#!/usr/bin/env node

/**
 * @file seed-staff-parlour-data.js
 * @description Seeds 3 Admin ParlourPlans, 5 Academy Students (with assigned plans & service quotas),
 * and 6 Parlour Products (Cream, Serum, Face Powder, Facial Kit, Hair Spa, Wax) directly into MongoDB
 * for all active tenants in Central DB.
 *
 * Usage: node backend/scripts/seed-staff-parlour-data.js
 */

import { connectCentralDB, disconnectCentralDB } from '../src/database/central/central.connection.js';
import { Tenant } from '../src/modules/superadmin/tenants/models/tenant.model.js';
import {
  ensureSeedStudentsForTenant,
} from '../src/modules/staff/students/staffStudents.controller.js';
import {
  ensureSeedProducts,
} from '../src/modules/staff/inventory/staffInventoryUsage.controller.js';
import { getTenantModel } from '../src/database/tenant/tenantModels.js';

const runSeed = async () => {
  await connectCentralDB();
  const tenants = await Tenant.find({ status: 'active' }).lean();
  console.log(`[SEED] Found ${tenants.length} active tenant(s).`);

  for (const t of tenants) {
    const tenantId = t._id.toString();
    const fakeReq = { tenantId, tenant: t };

    await ensureSeedStudentsForTenant(fakeReq);
    await ensureSeedProducts(fakeReq);

    const Student = getTenantModel(fakeReq, 'Student');
    const ParlourPlan = getTenantModel(fakeReq, 'ParlourPlan');
    const Product = getTenantModel(fakeReq, 'Product');

    const [stuCount, planCount, prodCount] = await Promise.all([
      Student.countDocuments({ tenantId }),
      ParlourPlan.countDocuments({ tenantId }),
      Product.countDocuments({ tenantId }),
    ]);
    console.log(
      `[SEED] Tenant ${t.slug || tenantId}: ${stuCount} Students, ${planCount} ParlourPlans, ${prodCount} Products.`
    );
  }

  await disconnectCentralDB();
  console.log('[SEED] Staff Parlour DB seed completed.');
};

runSeed().catch(async (err) => {
  console.error('[SEED ERROR]:', err);
  await disconnectCentralDB().catch(() => {});
  process.exit(1);
});
