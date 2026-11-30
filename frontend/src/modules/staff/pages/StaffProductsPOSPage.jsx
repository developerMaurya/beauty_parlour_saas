/**
 * @file StaffProductsPOSPage.jsx
 * @description Dedicated Parlour Product Sales & POS Retail Billing Page for Salon Staff.
 * Empowers parlour staff to browse inventory, create customer bills, add more items, and print receipts.
 * @module frontend/src/modules/staff/pages/StaffProductsPOSPage
 */

import React, { useState, useEffect } from 'react';
import { ParlourProductSalesManager } from '../../admin/components/parlour/ParlourProductSalesManager.jsx';
import { productFetcher } from '../../../services/api/admin/adminApi.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { ShoppingBag } from 'lucide-react';

export default function StaffProductsPOSPage() {
  const { success, error: toastError } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const res = await productFetcher.list({ limit: 100 });
      const raw = Array.isArray(res?.data) ? res.data : res?.data?.items || res?.data?.products || [];
      if (raw.length > 0) {
        // Map database fields (sellingPrice -> price, stockQuantity -> stock)
        const mapped = raw.map((p) => {
          const qty = p.stock !== undefined ? p.stock : (p.stockQuantity !== undefined ? p.stockQuantity : 25);
          const pr = p.price || p.sellingPrice || 999;
          return {
            ...p,
            id: p._id || p.id,
            price: Number(pr) || 999,
            stock: Number(qty) || 20,
            stockQuantity: Number(qty) || 20,
            category: p.category || 'Salon Retail',
            brand: p.brand || 'Professional Salon',
            image: p.imageUrl || p.image || 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400',
          };
        });
        setProducts(mapped);
      } else {
        // Fallback default parlour retail products
        setProducts([
          {
            _id: 'prod_01',
            id: 'prod_01',
            name: 'L’Oréal Professional Absolut Repair Hair Mask',
            brand: 'L’Oréal Pro',
            category: 'Hair Care',
            price: 850,
            stock: 18,
            minStock: 4,
            sku: 'LOR-MSK-500',
            image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400',
          },
          {
            _id: 'prod_02',
            id: 'prod_02',
            name: 'MAC Studio Fix Fluid SPF 15 Foundation',
            brand: 'M.A.C Cosmetics',
            category: 'Makeup',
            price: 3200,
            stock: 9,
            minStock: 2,
            sku: 'MAC-FND-NC25',
            image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=400',
          },
          {
            _id: 'prod_03',
            id: 'prod_03',
            name: 'O3+ Bridal Glow Facial Whitening Kit',
            brand: 'O3+ Professional',
            category: 'Skin Care',
            price: 1450,
            stock: 14,
            minStock: 3,
            sku: 'O3-KIT-BRD',
            image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400',
          },
          {
            _id: 'prod_04',
            id: 'prod_04',
            name: 'Moroccanoil Treatment Oil (Original)',
            brand: 'Moroccanoil',
            category: 'Hair Care',
            price: 2100,
            stock: 11,
            minStock: 3,
            sku: 'MOR-OIL-100',
            image: 'https://images.unsplash.com/photo-1608248597359-00994d80582d?auto=format&fit=crop&w=400',
          },
        ]);
      }
    } catch (err) {
      console.warn('Failed to load products for staff POS:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <ParlourProductSalesManager
        products={products}
        setProducts={setProducts}
        showToast={success}
      />
    </div>
  );
}

