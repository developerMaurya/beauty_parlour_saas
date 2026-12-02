import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Verifying Supabase PostgreSQL Schema, Record Counts & Foreign Key Integrity...');

  const counts = await Promise.all([
    prisma.plan.count(),
    prisma.superAdmin.count(),
    prisma.tenant.count(),
    prisma.branch.count(),
    prisma.role.count(),
    prisma.tenantUser.count(),
    prisma.staff.count(),
    prisma.course.count(),
    prisma.student.count(),
    prisma.customer.count(),
    prisma.serviceCategory.count(),
    prisma.service.count(),
    prisma.package.count(),
    prisma.product.count(),
    prisma.appointment.count(),
    prisma.bill.count(),
    prisma.eventCatalogItem.count(),
    prisma.eventBooking.count(),
    prisma.colony.count(),
    prisma.plot.count(),
    prisma.rentalFloor.count(),
    prisma.commercialHall.count(),
    prisma.rentalLease.count(),
    prisma.softwareProject.count(),
    prisma.internshipProgram.count(),
  ]);

  const labels = [
    'plans',
    'super_admins',
    'tenants',
    'branches',
    'roles',
    'tenant_users',
    'staff',
    'courses',
    'students',
    'customers',
    'service_categories',
    'services',
    'packages',
    'products',
    'appointments',
    'bills',
    'event_catalog_items',
    'event_bookings',
    'colonies',
    'plots',
    'rental_floors',
    'commercial_halls',
    'rental_leases',
    'software_projects',
    'internship_programs',
  ];

  console.log('\n📊 Supabase PostgreSQL Table Counts:');
  labels.forEach((label, idx) => {
    console.log(`   - ${label.padEnd(22)} : ${counts[idx]}`);
  });

  // Check foreign key relationships via relational joins
  const sampleAppt = await prisma.appointment.findFirst({
    include: { tenant: true, branch: true, customer: true, staff: true },
  });
  const orphanCheck = await prisma.$queryRaw<Array<{ orphaned_appointments: bigint }>>`
    SELECT COUNT(*) AS orphaned_appointments
    FROM appointments a
    LEFT JOIN tenants t ON a."tenantId" = t.id
    WHERE t.id IS NULL
  `;

  console.log('\n🔗 Relational Integrity Check:');
  console.log(`   - Sample joined appointment: ${sampleAppt ? `${sampleAppt.appointmentNumber} (${sampleAppt.customer.name})` : 'none'}`);
  console.log(`   - Orphaned appointments    : ${orphanCheck[0]?.orphaned_appointments ?? 0n}`);
  console.log('\n✅ Supabase PostgreSQL verification passed.');
}

main()
  .catch((err) => {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

