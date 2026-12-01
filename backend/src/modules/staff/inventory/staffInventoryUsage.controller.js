/**
 * @file staffInventoryUsage.controller.js
 * @description Staff Product Catalog CRUD, Retail POS Sales Billing, Inventory Requests, and Treatment Product Usage Tracking.
 * @module backend/src/modules/staff/inventory/staffInventoryUsage.controller
 */

import mongoose from 'mongoose';
import { getTenantModel } from '../../../database/tenant/tenantModels.js';
import { sendSuccess, sendError, sendListResponse } from '../../../utils/response.utils.js';

export const DEFAULT_STAFF_PRODUCTS = [
  {
    name: 'Lotus Herbals Radiant Gold Glow Cream (100g)',
    sku: 'SKU-CRM-101',
    category: 'Skin Care',
    brand: 'Lotus Professional',
    description: 'Day & bridal skin brightening moisturizing cream with 24K gold leaf extract.',
    costPrice: 320,
    sellingPrice: 495,
    stockQuantity: 28,
    minStockAlert: 5,
    unit: 'jar',
    imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
  {
    name: 'L’Oréal Professionnel Mythic Oil Hair Serum (100ml)',
    sku: 'SKU-SRM-102',
    category: 'Hair Care',
    brand: 'L’Oréal Pro',
    description: 'Argan-enriched anti-frizz glossy hair serum for blow-dry & keratin finish.',
    costPrice: 780,
    sellingPrice: 1150,
    stockQuantity: 22,
    minStockAlert: 4,
    unit: 'bottle',
    imageUrl: 'https://images.unsplash.com/photo-1608248597359-00994d80582d?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
  {
    name: 'MAC Studio Fix Powder Plus Foundation (NC25)',
    sku: 'SKU-PWD-103',
    category: 'Makeup & Bridal',
    brand: 'M.A.C Cosmetics',
    description: 'Oil-controlling ultra-matte compact face powder for camera-ready HD makeup.',
    costPrice: 2200,
    sellingPrice: 2950,
    stockQuantity: 12,
    minStockAlert: 3,
    unit: 'compact',
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
  {
    name: 'O3+ Bridal Glow & Whitening Facial Kit',
    sku: 'SKU-O3-104',
    category: 'Skin Care',
    brand: 'O3+ Professional',
    description: 'Oxygenating whitening & bridal glow facial ritual single-session box.',
    costPrice: 980,
    sellingPrice: 1450,
    stockQuantity: 16,
    minStockAlert: 4,
    unit: 'kit',
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
  {
    name: 'Matrix Biolage Deep Smoothing Hair Spa Cream (490g)',
    sku: 'SKU-SPA-105',
    category: 'Hair Care',
    brand: 'Matrix Biolage',
    description: 'Avocado & grape seed intense repair hair spa conditioning cream.',
    costPrice: 540,
    sellingPrice: 820,
    stockQuantity: 19,
    minStockAlert: 4,
    unit: 'tub',
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
  {
    name: 'Rica Milk Liposoluble Smooth Wax (800ml)',
    sku: 'SKU-WAX-106',
    category: 'Waxing & Consumables',
    brand: 'Rica Italy',
    description: 'Gentle titanium dioxide sensitive-skin honey milk wax tin.',
    costPrice: 890,
    sellingPrice: 1350,
    stockQuantity: 14,
    minStockAlert: 3,
    unit: 'tin',
    imageUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=400&q=80',
    status: 'active',
  },
];

export const ensureSeedProducts = async (req) => {
  const ProductModel = getTenantModel(req, 'Product');
  const count = await ProductModel.countDocuments({ tenantId: req.tenantId });
  if (count === 0) {
    await ProductModel.insertMany(
      DEFAULT_STAFF_PRODUCTS.map((p) => ({
        ...p,
        tenantId: req.tenantId,
        branchId: req.currentBranchId || null,
      }))
    );
  }
};

// ==========================================
// 1. PRODUCT CRUD & CATALOG (Filter + Pagination)
// ==========================================
export const getProducts = async (req, res) => {
  try {
    await ensureSeedProducts(req);

    const ProductModel = getTenantModel(req, 'Product');
    const filter = { tenantId: req.tenantId };

    if (req.query.category && req.query.category !== 'ALL' && req.query.category !== 'all') {
      filter.category = { $regex: `^${req.query.category.trim()}$`, $options: 'i' };
    }

    if (req.query.search && req.query.search.trim()) {
      const q = req.query.search.trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { sku: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }

    if (req.query.stockStatus === 'OUT_OF_STOCK') {
      filter.stockQuantity = { $lte: 0 };
    } else if (req.query.stockStatus === 'LOW_STOCK') {
      filter.stockQuantity = { $gt: 0, $lte: 5 };
    } else if (req.query.stockStatus === 'IN_STOCK') {
      filter.stockQuantity = { $gt: 0 };
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      ProductModel.find(filter).sort({ createdAt: -1, name: 1 }).skip(skip).limit(limit),
      ProductModel.countDocuments(filter),
    ]);

    return sendListResponse(res, products, {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    return sendError(res, 'Failed to fetch products', [error.message], 500);
  }
};

export const getProduct = async (req, res) => {
  try {
    const ProductModel = getTenantModel(req, 'Product');
    const product = await ProductModel.findOne({
      _id: req.params.productId,
      tenantId: req.tenantId,
    });
    if (!product) return sendError(res, 'Product not found', [], 404);
    return sendSuccess(res, 'Product details fetched', product);
  } catch (error) {
    return sendError(res, 'Failed to fetch product', [error.message], 500);
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      barcode,
      category,
      brand,
      description,
      costPrice,
      sellingPrice,
      stockQuantity,
      minStockAlert,
      unit,
      imageUrl,
    } = req.body;

    if (!name?.trim() || sellingPrice === undefined) {
      return sendError(res, 'Product name and selling price are required', [], 400);
    }

    const ProductModel = getTenantModel(req, 'Product');
    const InventoryTransaction = getTenantModel(req, 'InventoryTransaction');

    const productSku = sku?.trim() || `SKU-${Date.now().toString().slice(-6)}`;
    const qty = Math.max(0, Number(stockQuantity) || 0);

    const product = await ProductModel.create({
      tenantId: req.tenantId,
      branchId: req.currentBranchId || req.staff?.branchId || null,
      name: name.trim(),
      sku: productSku,
      barcode: barcode || '',
      category: category?.trim() || 'Beauty Products',
      brand: brand?.trim() || 'Salon Professional',
      description: description || '',
      costPrice: Number(costPrice) || Math.round(Number(sellingPrice) * 0.7),
      sellingPrice: Number(sellingPrice),
      stockQuantity: qty,
      minStockAlert: Number(minStockAlert) || 5,
      unit: unit?.trim() || 'pcs',
      imageUrl: imageUrl?.trim() || 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
      status: 'active',
    });

    if (qty > 0) {
      await InventoryTransaction.create({
        tenantId: req.tenantId,
        productId: product._id,
        branchId: product.branchId,
        type: 'STOCK_IN',
        quantity: qty,
        previousStock: 0,
        currentStock: qty,
        reason: `Added by Staff (${req.staff?.name || 'Salon Staff'})`,
        performedBy: req.staffId || null,
      });
    }

    return sendSuccess(res, `Product "${product.name}" added to inventory`, product, 201);
  } catch (error) {
    return sendError(res, `Failed to create product: ${error.message}`, [], 500);
  }
};

export const updateProduct = async (req, res) => {
  try {
    const ProductModel = getTenantModel(req, 'Product');
    const InventoryTransaction = getTenantModel(req, 'InventoryTransaction');

    const product = await ProductModel.findOne({ _id: req.params.productId, tenantId: req.tenantId });
    if (!product) return sendError(res, 'Product not found', [], 404);

    const prevStock = product.stockQuantity || 0;
    const fields = ['name', 'sku', 'barcode', 'category', 'brand', 'description', 'unit', 'imageUrl', 'status'];
    for (const f of fields) {
      if (req.body[f] !== undefined) {
        product[f] = typeof req.body[f] === 'string' ? req.body[f].trim() : req.body[f];
      }
    }
    if (req.body.costPrice !== undefined) product.costPrice = Number(req.body.costPrice) || 0;
    if (req.body.sellingPrice !== undefined) product.sellingPrice = Number(req.body.sellingPrice) || 0;
    if (req.body.minStockAlert !== undefined) product.minStockAlert = Number(req.body.minStockAlert) || 5;
    if (req.body.stockQuantity !== undefined) product.stockQuantity = Math.max(0, Number(req.body.stockQuantity) || 0);

    await product.save();

    if (req.body.stockQuantity !== undefined && product.stockQuantity !== prevStock) {
      await InventoryTransaction.create({
        tenantId: req.tenantId,
        productId: product._id,
        branchId: product.branchId || null,
        type: product.stockQuantity > prevStock ? 'STOCK_IN' : 'ADJUST',
        quantity: Math.abs(product.stockQuantity - prevStock),
        previousStock: prevStock,
        currentStock: product.stockQuantity,
        reason: `Updated by Staff (${req.staff?.name || 'Salon Staff'})`,
        performedBy: req.staffId || null,
      });
    }

    return sendSuccess(res, 'Product updated successfully', product);
  } catch (error) {
    return sendError(res, `Failed to update product: ${error.message}`, [], 500);
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const ProductModel = getTenantModel(req, 'Product');
    const deleted = await ProductModel.findOneAndDelete({
      _id: req.params.productId,
      tenantId: req.tenantId,
    });
    if (!deleted) return sendError(res, 'Product not found', [], 404);
    return sendSuccess(res, `Product "${deleted.name}" removed from catalog`, { id: deleted._id });
  } catch (error) {
    return sendError(res, `Failed to delete product: ${error.message}`, [], 500);
  }
};

// ==========================================
// 2. POS PRODUCT BILLING & SALES HISTORY (DB Backed)
// ==========================================
export const createPosBill = async (req, res) => {
  try {
    const {
      items = [],
      customerId = null,
      studentId = null,
      customerName = 'Walk-in Client',
      customerPhone = '',
      paymentMethod = 'CASH',
      discountTotal = 0,
      taxRate = 0,
      notes = '',
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return sendError(res, 'At least one product item is required to generate a bill', [], 400);
    }

    const ProductModel = getTenantModel(req, 'Product');
    const InventoryTransaction = getTenantModel(req, 'InventoryTransaction');
    const BillModel = getTenantModel(req, 'Bill');
    const BranchModel = getTenantModel(req, 'Branch');

    let branchId = req.currentBranchId || req.staff?.branchId || req.staff?.primaryBranch || null;
    if (!branchId) {
      const b = await BranchModel.findOne({ tenantId: req.tenantId });
      branchId = b?._id;
    }
    if (!branchId) {
      return sendError(res, 'No active branch found for billing', [], 400);
    }

    const billItems = [];
    let subtotal = 0;

    // Validate all products & stock before mutating
    const productDocs = [];
    for (const line of items) {
      const qty = Math.max(1, Number(line.quantity) || 1);
      let prod = null;
      if (line.productId && mongoose.Types.ObjectId.isValid(line.productId)) {
        prod = await ProductModel.findOne({ _id: line.productId, tenantId: req.tenantId });
      }
      if (!prod) {
        return sendError(res, `Product not found (${line.name || line.productId})`, [], 404);
      }
      if ((prod.stockQuantity || 0) < qty) {
        return sendError(res, `Insufficient stock for ${prod.name}. Available: ${prod.stockQuantity || 0}`, [], 400);
      }
      productDocs.push({ prod, qty, unitPrice: Number(line.unitPrice ?? prod.sellingPrice ?? 0) });
    }

    for (const { prod, qty, unitPrice } of productDocs) {
      const prevStock = prod.stockQuantity || 0;
      prod.stockQuantity = prevStock - qty;
      await prod.save();

      await InventoryTransaction.create({
        tenantId: req.tenantId,
        productId: prod._id,
        branchId,
        type: 'STOCK_OUT',
        quantity: qty,
        previousStock: prevStock,
        currentStock: prod.stockQuantity,
        reason: `POS Retail Sale (${customerName})`,
        performedBy: req.staffId || null,
      });

      const lineTotal = unitPrice * qty;
      subtotal += lineTotal;
      billItems.push({
        itemType: 'product',
        itemId: prod._id,
        name: prod.name,
        quantity: qty,
        unitPrice,
        discountAmount: 0,
        taxAmount: 0,
        totalPrice: lineTotal,
        staffId: req.staffId || null,
      });
    }

    const discount = Math.max(0, Number(discountTotal) || 0);
    const taxableBase = Math.max(0, subtotal - discount);
    const taxAmount = Math.round(taxableBase * ((Number(taxRate) || 0) / 100));
    const grandTotal = taxableBase + taxAmount;

    const billCount = await BillModel.countDocuments({ tenantId: req.tenantId });
    const billNumber = `INV-${new Date().getFullYear()}-${String(billCount + 101).padStart(4, '0')}`;

    const bill = await BillModel.create({
      tenantId: req.tenantId,
      billNumber,
      billType: 'POS_RETAIL',
      branchId,
      customerId: mongoose.Types.ObjectId.isValid(customerId) ? customerId : null,
      studentId: mongoose.Types.ObjectId.isValid(studentId) ? studentId : null,
      staffId: req.staffId || null,
      customerName: customerName?.trim() || 'Walk-in Client',
      customerPhone: customerPhone?.trim() || '',
      billedByName: req.staff?.name || 'Salon Counter POS',
      items: billItems,
      subtotal,
      discountTotal: discount,
      taxTotal: taxAmount,
      grandTotal,
      paidAmount: grandTotal,
      balanceAmount: 0,
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'CASH',
      notes: notes || 'Parlour retail product sale',
    });

    return sendSuccess(res, `Bill ${bill.billNumber} created & stock updated`, bill, 201);
  } catch (error) {
    return sendError(res, `Failed to process POS bill: ${error.message}`, [], 500);
  }
};

export const listPosBills = async (req, res) => {
  try {
    const BillModel = getTenantModel(req, 'Bill');
    const filter = {
      tenantId: req.tenantId,
      $or: [{ billType: 'POS_RETAIL' }, { 'items.itemType': 'product' }],
    };

    if (req.query.paymentMethod && req.query.paymentMethod !== 'ALL') {
      filter.paymentMethod = { $regex: `^${req.query.paymentMethod.trim()}$`, $options: 'i' };
    }

    if (req.query.timeRange && req.query.timeRange !== 'all') {
      const now = new Date();
      const start = new Date();
      if (req.query.timeRange === 'today') {
        start.setHours(0, 0, 0, 0);
      } else if (req.query.timeRange === '7days') {
        start.setDate(now.getDate() - 7);
      } else if (req.query.timeRange === '30days') {
        start.setDate(now.getDate() - 30);
      }
      filter.createdAt = { $gte: start };
    } else if (req.query.fromDate && req.query.toDate) {
      filter.createdAt = {
        $gte: new Date(req.query.fromDate),
        $lte: new Date(`${req.query.toDate}T23:59:59.999Z`),
      };
    }

    if (req.query.search && req.query.search.trim()) {
      const q = req.query.search.trim();
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { billNumber: { $regex: q, $options: 'i' } },
          { customerName: { $regex: q, $options: 'i' } },
          { customerPhone: { $regex: q, $options: 'i' } },
          { 'items.name': { $regex: q, $options: 'i' } },
        ],
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const [bills, total, allFilteredForTotals] = await Promise.all([
      BillModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      BillModel.countDocuments(filter),
      BillModel.find(filter).select('grandTotal items'),
    ]);

    const totalRevenue = allFilteredForTotals.reduce((s, b) => s + (Number(b.grandTotal) || 0), 0);
    const totalUnitsSold = allFilteredForTotals.reduce(
      (s, b) => s + (b.items || []).reduce((acc, it) => acc + (Number(it.quantity) || 0), 0),
      0
    );

    return res.status(200).json({
      success: true,
      data: bills,
      summary: { totalRevenue, totalBills: total, totalUnitsSold },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return sendError(res, `Failed to list POS bills: ${error.message}`, [], 500);
  }
};

export const getPosBillById = async (req, res) => {
  try {
    const BillModel = getTenantModel(req, 'Bill');
    const bill = await BillModel.findOne({ _id: req.params.billId, tenantId: req.tenantId });
    if (!bill) return sendError(res, 'Bill not found', [], 404);
    return sendSuccess(res, 'POS Bill fetched', bill);
  } catch (error) {
    return sendError(res, error.message, [], 500);
  }
};

export const getInventoryStock = getProducts;

export const getAvailability = async (req, res) => {
  try {
    const ProductModel = getTenantModel(req, 'Product');
    const product = await ProductModel.findOne({
      _id: req.params.productId,
      tenantId: req.tenantId,
    }).select('name sku stockQuantity minStockAlert');

    return sendSuccess(
      res,
      'Product stock availability fetched',
      {
        inStock: (product?.stockQuantity || 0) > 0,
        availableUnits: product?.stockQuantity || 0,
      }
    );
  } catch (error) {
    return sendError(res, 'Failed to check availability', [error.message], 500);
  }
};

// Section 27: Inventory Requests
export const createInventoryRequest = async (req, res) => {
  try {
    const InventoryReqModel = getTenantModel(req, 'InventoryRequest');
    const ProductModel = getTenantModel(req, 'Product');
    const { productId, quantity, reason, priority } = req.body;

    if (!productId || !quantity) {
      return sendError(res, 'Product and required quantity are required', [], 400);
    }

    const product = await ProductModel.findById(productId);
    if (!product) return sendError(res, 'Target product not found', [], 404);

    const reqDoc = await InventoryReqModel.create({
      tenantId: req.tenantId,
      branchId: req.currentBranchId || req.staff?.branchId,
      staffId: req.staffId,
      productId,
      productName: product.name,
      quantity: Number(quantity),
      reason: reason || 'Salon treatment consumable replenishment',
      priority: priority || 'medium',
      status: 'pending',
    });

    return sendSuccess(res, 'Stock replenishment request logged for inventory manager', reqDoc, 201);
  } catch (error) {
    return sendError(res, 'Failed to submit inventory request', [error.message], 500);
  }
};

export const listInventoryRequests = async (req, res) => {
  try {
    const InventoryReqModel = getTenantModel(req, 'InventoryRequest');
    const requests = await InventoryReqModel.find({
      tenantId: req.tenantId,
      staffId: req.staffId,
    }).sort({ createdAt: -1 });
    return sendSuccess(res, 'Staff inventory requests fetched', requests);
  } catch (error) {
    return sendError(res, 'Failed to fetch requests', [error.message], 500);
  }
};

export const getInventoryRequest = async (req, res) => {
  try {
    const InventoryReqModel = getTenantModel(req, 'InventoryRequest');
    const request = await InventoryReqModel.findOne({
      _id: req.params.requestId,
      tenantId: req.tenantId,
      staffId: req.staffId,
    });
    return sendSuccess(res, 'Request details fetched', request);
  } catch (error) {
    return sendError(res, 'Failed to fetch request', [error.message], 500);
  }
};

export const cancelInventoryRequest = async (req, res) => {
  try {
    const InventoryReqModel = getTenantModel(req, 'InventoryRequest');
    const reqDoc = await InventoryReqModel.findOneAndUpdate(
      { _id: req.params.requestId, tenantId: req.tenantId, staffId: req.staffId, status: 'pending' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );
    return sendSuccess(res, 'Inventory request cancelled', reqDoc);
  } catch (error) {
    return sendError(res, 'Failed to cancel request', [error.message], 500);
  }
};

// Section 28: Staff Service Product Usage
export const recordServiceUsage = async (req, res) => {
  try {
    const UsageModel = getTenantModel(req, 'ServiceUsage');
    const { serviceId, appointmentId, customerId, productId, quantity, notes } = req.body;

    let effectiveServiceId = serviceId;
    let effectiveCustomerId = customerId;

    if (!effectiveServiceId && appointmentId) {
      const AppointmentModel = getTenantModel(req, 'Appointment');
      const appt = await AppointmentModel.findById(appointmentId);
      if (appt) {
        effectiveServiceId = appt.services?.[0]?.serviceId || appt.serviceId || appt.service;
        effectiveCustomerId = effectiveCustomerId || appt.customerId || appt.customer;
      }
    }

    if (!effectiveServiceId || !productId || !quantity) {
      return sendError(res, 'serviceId, productId, and quantity are required', [], 400);
    }

    const branchId = req.currentBranchId || req.staff?.branchId || req.staff?.primaryBranch;

    const usage = await UsageModel.create({
      tenantId: req.tenantId,
      branchId,
      staffId: req.staffId,
      serviceId: effectiveServiceId,
      appointmentId: appointmentId || null,
      customerId: effectiveCustomerId || null,
      productId,
      quantity: Number(quantity),
      notes: notes || '',
    });

    return sendSuccess(res, 'Consumable usage recorded for treatment', usage, 201);
  } catch (error) {
    return sendError(res, 'Failed to record product usage', [error.message], 500);
  }
};

export const listServiceUsage = async (req, res) => {
  try {
    const UsageModel = getTenantModel(req, 'ServiceUsage');
    const usages = await UsageModel.find({
      tenantId: req.tenantId,
      staffId: req.staffId,
    })
      .populate('serviceId', 'name')
      .populate('productId', 'name sku')
      .sort({ createdAt: -1 });
    return sendSuccess(res, 'Service product usage history fetched', usages);
  } catch (error) {
    return sendError(res, 'Failed to fetch usage history', [error.message], 500);
  }
};

export const getServiceUsageById = async (req, res) => {
  try {
    const UsageModel = getTenantModel(req, 'ServiceUsage');
    const usage = await UsageModel.findOne({
      _id: req.params.usageId,
      tenantId: req.tenantId,
      staffId: req.staffId,
    })
      .populate('serviceId', 'name')
      .populate('productId', 'name sku');
    if (!usage) return sendError(res, 'Service usage record not found', [], 404);
    return sendSuccess(res, 'Service product usage record fetched', usage);
  } catch (error) {
    return sendError(res, 'Failed to fetch usage record', [error.message], 500);
  }
};

export const getProductById = getProduct;
export const getInventory = getInventoryStock;
export const getInventoryAvailability = getAvailability;
export const getInventoryRequests = listInventoryRequests;
export const getInventoryRequestById = getInventoryRequest;
export const logServiceUsage = recordServiceUsage;
export const getServiceUsageList = listServiceUsage;

export default {
  getProducts,
  getProduct,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createPosBill,
  listPosBills,
  getPosBillById,
  getInventoryStock,
  getInventory,
  getAvailability,
  getInventoryAvailability,
  createInventoryRequest,
  listInventoryRequests,
  getInventoryRequests,
  getInventoryRequest,
  getInventoryRequestById,
  cancelInventoryRequest,
  recordServiceUsage,
  logServiceUsage,
  listServiceUsage,
  getServiceUsageById,
};
