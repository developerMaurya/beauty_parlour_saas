'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  Tag,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Award,
  UserCheck,
  Edit3,
  BookOpen,
  Layers,
  Users,
  Calendar,
  Building,
  KeyRound,
} from 'lucide-react';
import { adminService } from '@/services/apiServices';
import { ModernDataList } from '@/components/shell/ModernDataList';
import { ModernModal } from '@/components/shell/ModernModal';
import { CloudinaryImagePicker } from '@/components/admin/CloudinaryImagePicker';
import { MultiFeatureInput } from '@/components/admin/MultiFeatureInput';
import { AdminLeaveManagementPanel } from '@/components/admin/AdminLeaveManagementPanel';
import { AdminVerticalOrgSetupPanel } from '@/components/admin/AdminMasterEntriesPanel';

/* ============================================================================
   1. PARLOUR SERVICES & OFFERS/COUPONS CRUD PANEL
============================================================================ */
export function AdminServicesOffersPanel({
  services,
  subServices,
  offers,
  coupons,
  initialSubTab = 'services',
  onRefresh,
  setMsg,
}: {
  services: any[];
  subServices: any[];
  offers: any[];
  coupons: any[];
  initialSubTab?: 'services' | 'subservices' | 'offers' | 'coupons';
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const presetCategories = [
    'Makeup Studio',
    'Hair Cutting & Styling',
    'Skin, Massage & Pedicure',
    'Nails, Lens Setting & Ear Piercing',
  ];
  const categoryOptions = Array.from(
    new Set([
      ...presetCategories,
      ...services.map((s) => s.category?.name).filter(Boolean),
    ]),
  );

  const [sub, setSub] = useState<'services' | 'subservices' | 'offers' | 'coupons'>(initialSubTab);
  useEffect(() => setSub(initialSubTab), [initialSubTab]);
  const [serviceAddOpen, setServiceAddOpen] = useState(false);
  const [offerAddOpen, setOfferAddOpen] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [srvForm, setSrvForm] = useState({
    name: '',
    categoryName: 'Makeup Studio',
    price: '',
    durationMinutes: '45',
    description: '',
    productsUsed: '',
    highlights: '',
    imageUrl: '',
    features: [] as string[],
    homeServiceAllowed: true,
    subserviceIds: [] as string[],
  });
  const [editSrv, setEditSrv] = useState<any | null>(null);
  const [offerForm, setOfferForm] = useState({ name: '', description: '', discountType: 'percentage', discountValue: '20', minimumAmount: '500' });
  const [editOffer, setEditOffer] = useState<any | null>(null);
  const [couponForm, setCouponForm] = useState({ id: '', code: '', description: '', discountType: 'percentage', discountValue: '15', minimumAmount: '999', maximumDiscount: '500', status: 'active' });
  const [subServiceModalOpen, setSubServiceModalOpen] = useState(false);
  const [subServiceForm, setSubServiceForm] = useState({ id: '', name: '', description: '', status: 'active' });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'services', label: `Salon Services (${services.length})`, icon: Sparkles },
          { id: 'subservices', label: `Sub-Services (${subServices.length})`, icon: Layers },
          { id: 'offers', label: `Promotional Offers (${offers.length})`, icon: Tag },
          { id: 'coupons', label: `Promo Coupons (${coupons.length})`, icon: CheckCircle2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id as any)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {sub === 'services' && (
        <div className="space-y-4">
          <ModernModal open={serviceAddOpen} onClose={() => setServiceAddOpen(false)} title="Add Parlour Service" maxWidth="max-w-2xl">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const matchedCat = services.find((s) => s.category?.name === srvForm.categoryName)?.category;
              await adminService.createService({
                name: srvForm.name,
                categoryId: matchedCat?.id,
                categoryName: srvForm.categoryName,
                price: Number(srvForm.price || 0),
                discountPrice: Number(srvForm.price || 0),
                durationMinutes: Number(srvForm.durationMinutes || 45),
                description: srvForm.description,
                productsUsed: srvForm.productsUsed,
                highlights: srvForm.highlights,
                imageUrl: srvForm.imageUrl,
                features: srvForm.features,
                homeServiceAllowed: srvForm.homeServiceAllowed,
                subserviceIds: srvForm.subserviceIds,
              });
              setSrvForm({
                name: '',
                categoryName: srvForm.categoryName,
                price: '',
                durationMinutes: '45',
                description: '',
                productsUsed: '',
                highlights: '',
                imageUrl: '',
                features: [],
                homeServiceAllowed: true,
                subserviceIds: [],
              });
              setMsg('Salon service added!');
              setServiceAddOpen(false);
              onRefresh();
            }}
            className="space-y-3"
          >
            <select
              value={srvForm.categoryName}
              onChange={(e) => setSrvForm({ ...srvForm, categoryName: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-bold text-[#09090B]"
            >
              {categoryOptions.map((catName) => (
                <option key={catName} value={catName}>
                  {catName}
                </option>
              ))}
            </select>
            <input required placeholder="Service Name (e.g. U-Cut Hair, Bridal HD) *" value={srvForm.name} onChange={(e) => setSrvForm({ ...srvForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Price ₹ *" value={srvForm.price} onChange={(e) => setSrvForm({ ...srvForm, price: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required type="number" placeholder="Minutes" value={srvForm.durationMinutes} onChange={(e) => setSrvForm({ ...srvForm, durationMinutes: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <textarea rows={2} placeholder="Service Description (What will be performed)" value={srvForm.description} onChange={(e) => setSrvForm({ ...srvForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input placeholder="Products / Kits Used (e.g. O3+ De-Tan, Gelish UV, Sterile Kit)" value={srvForm.productsUsed} onChange={(e) => setSrvForm({ ...srvForm, productsUsed: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <CloudinaryImagePicker
              label="Service Photo (Cloudinary)"
              folder="golden-beauty-services"
              value={srvForm.imageUrl}
              onChange={(url) => setSrvForm({ ...srvForm, imageUrl: url })}
            />
            <MultiFeatureInput
              label="Included Features & Steps"
              values={srvForm.features}
              onChange={(next) => setSrvForm({ ...srvForm, features: next })}
              placeholder="e.g. Cuticle Care & Soak, De-Tan Pack..."
              suggestions={['Sterile Single-Use Kit', 'Genuine Salon Products', 'Relaxing Finishing Massage', 'Aftercare Consultation']}
            />
            <label className="flex items-center gap-2 text-xs font-bold text-[#09090B] cursor-pointer">
              <input type="checkbox" checked={srvForm.homeServiceAllowed} onChange={(e) => setSrvForm({ ...srvForm, homeServiceAllowed: e.target.checked })} className="accent-[#09090B]" />
              Allow Home Visit Booking
            </label>
            {subServices.length > 0 && (
              <div className="rounded-xl border border-zinc-200 p-3">
                <p className="mb-2 text-xs font-bold text-[#09090B]">Attach Sub-Services</p>
                <div className="grid max-h-28 grid-cols-2 gap-2 overflow-y-auto">
                  {subServices.filter((item) => item.status !== 'inactive').map((item) => (
                    <label key={item.id} className="flex items-center gap-2 text-[11px] text-zinc-700">
                      <input type="checkbox" checked={srvForm.subserviceIds.includes(item.id)} onChange={(e) => setSrvForm({ ...srvForm, subserviceIds: e.target.checked ? [...srvForm.subserviceIds, item.id] : srvForm.subserviceIds.filter((id) => id !== item.id) })} />
                      {item.name}
                    </label>
                  ))}
                </div>
              </div>
            )}
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
              Save Service
            </button>
          </form>
          </ModernModal>

          <div>
            <ModernDataList
              title="Golden Beauty Parlour Services Catalog"
              rows={services}
              getRowId={(s) => s.id}
              searchKeys={(s) => `${s.name} ${s.category?.name || ''} ${s.description || ''}`}
              headerRight={
                <button type="button" onClick={() => setServiceAddOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
                  <Plus size={14} /> Add Service
                </button>
              }
              columns={[
                {
                  key: 'name',
                  label: 'Service',
                  sortValue: (s) => s.name,
                  render: (s) => (
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="font-bold text-[#09090B] m-0">{s.name}</p>
                        {s.category?.name && (
                          <span className="rounded-full bg-[#FAF5F0] border border-[#E6DCD2] px-2 py-0.5 text-[10px] font-extrabold text-[#9D174D]">
                            {s.category.name}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-500 m-0 mt-0.5">{s.durationMinutes} min {s.homeServiceAllowed ? '• Home Visit OK' : ''}</p>
                    </div>
                  ),
                },
                { key: 'price', label: 'Price', align: 'right', render: (s) => <span className="mono-num font-extrabold text-[#09090B]">₹{Number(s.discountPrice || s.price).toLocaleString('en-IN')}</span> },
                {
                  key: 'status',
                  label: 'Status',
                  render: (s) => (
                    <select
                      aria-label={`Change status for ${s.name}`}
                      value={s.status || (s.isActive === false ? 'inactive' : 'active')}
                      onChange={async (e) => {
                        const status = e.target.value;
                        try {
                          await adminService.updateService(s.id, { status, isActive: status === 'active' });
                          setMsg(`${s.name} marked ${status}.`);
                          onRefresh();
                        } catch (error) {
                          setMsg(error instanceof Error ? error.message : `Could not update ${s.name} status.`);
                        }
                      }}
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  ),
                },
                {
                  key: 'act',
                  label: 'Manage',
                  align: 'right',
                  render: (s) => (
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setEditSrv({
                            ...s,
                            categoryName: s.category?.name || 'Makeup Studio',
                            productsUsed: s.productsUsed || '',
                            imageUrl: s.imageUrl || '',
                            features: Array.isArray(s.features) ? s.features : [],
                            subserviceIds: Array.isArray(s.subserviceIds) ? s.subserviceIds : [],
                          })
                        }
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B] cursor-pointer"
                      >
                        <Edit3 size={12} />
                      </button>
                      <button type="button" onClick={async () => { await adminService.deleteService(s.id); setMsg('Service deleted'); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <ModernModal open={Boolean(editSrv)} onClose={() => setEditSrv(null)} title="Edit Parlour Service">
            {editSrv && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const matchedCat = services.find((s) => s.category?.name === editSrv.categoryName)?.category;
                  await adminService.updateService(editSrv.id, {
                    name: editSrv.name,
                    ...(matchedCat?.id ? { categoryId: matchedCat.id } : { categoryName: editSrv.categoryName }),
                    price: Number(editSrv.price),
                    discountPrice: Number(editSrv.discountPrice || editSrv.price),
                    durationMinutes: Number(editSrv.durationMinutes || 45),
                    description: editSrv.description || '',
                    productsUsed: editSrv.productsUsed || '',
                    imageUrl: editSrv.imageUrl || '',
                    features: Array.isArray(editSrv.features) ? editSrv.features : [],
                    homeServiceAllowed: Boolean(editSrv.homeServiceAllowed),
                    subserviceIds: Array.isArray(editSrv.subserviceIds) ? editSrv.subserviceIds : [],
                  });
                  setEditSrv(null);
                  setMsg('Service updated!');
                  onRefresh();
                }}
                className="space-y-3"
              >
                <select
                  value={editSrv.categoryName || 'Makeup Studio'}
                  onChange={(e) => setEditSrv({ ...editSrv, categoryName: e.target.value })}
                  className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs font-bold text-[#09090B]"
                >
                  {categoryOptions.map((catName) => (
                    <option key={catName} value={catName}>
                      {catName}
                    </option>
                  ))}
                </select>
                <input required value={editSrv.name} onChange={(e) => setEditSrv({ ...editSrv, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="number" value={editSrv.price} onChange={(e) => setEditSrv({ ...editSrv, price: e.target.value, discountPrice: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                  <input required type="number" value={editSrv.durationMinutes} onChange={(e) => setEditSrv({ ...editSrv, durationMinutes: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                </div>
                <textarea rows={2} placeholder="Description" value={editSrv.description || ''} onChange={(e) => setEditSrv({ ...editSrv, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                <input placeholder="Products / Kits Used" value={editSrv.productsUsed || ''} onChange={(e) => setEditSrv({ ...editSrv, productsUsed: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                <CloudinaryImagePicker
                  label="Service Photo (Cloudinary)"
                  folder="golden-beauty-services"
                  value={editSrv.imageUrl || ''}
                  onChange={(url) => setEditSrv({ ...editSrv, imageUrl: url })}
                />
                <MultiFeatureInput
                  label="Included Features"
                  values={Array.isArray(editSrv.features) ? editSrv.features : []}
                  onChange={(next) => setEditSrv({ ...editSrv, features: next })}
                />
                <label className="flex items-center gap-2 text-xs font-bold text-[#09090B] cursor-pointer">
                  <input type="checkbox" checked={Boolean(editSrv.homeServiceAllowed)} onChange={(e) => setEditSrv({ ...editSrv, homeServiceAllowed: e.target.checked })} className="accent-[#09090B]" />
                  Allow Home Visit Booking
                </label>
                {subServices.length > 0 && (
                  <div className="rounded-xl border border-zinc-200 p-3">
                    <p className="mb-2 text-xs font-bold text-[#09090B]">Attach Sub-Services</p>
                    <div className="grid max-h-28 grid-cols-2 gap-2 overflow-y-auto">
                      {subServices.filter((item) => item.status !== 'inactive').map((item) => (
                        <label key={item.id} className="flex items-center gap-2 text-[11px] text-zinc-700">
                          <input type="checkbox" checked={(editSrv.subserviceIds || []).includes(item.id)} onChange={(e) => setEditSrv({ ...editSrv, subserviceIds: e.target.checked ? [...(editSrv.subserviceIds || []), item.id] : (editSrv.subserviceIds || []).filter((id: string) => id !== item.id) })} />
                          {item.name}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
                <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Update Service</button>
              </form>
            )}
          </ModernModal>
        </div>
      )}

      {sub === 'subservices' && (
        <div className="space-y-4">
          <ModernModal open={subServiceModalOpen} onClose={() => setSubServiceModalOpen(false)} title={subServiceForm.id ? 'Edit Sub-Service' : 'Create Sub-Service'} subtitle="Reusable sub-services can be selected while creating or editing a salon service">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const payload = { name: subServiceForm.name, description: subServiceForm.description, status: subServiceForm.status };
                if (subServiceForm.id) {
                  await adminService.updateSubService(subServiceForm.id, payload);
                  setMsg('Sub-service updated!');
                } else {
                  await adminService.createSubService(payload);
                  setMsg('Sub-service created!');
                }
                setSubServiceForm({ id: '', name: '', description: '', status: 'active' });
                setSubServiceModalOpen(false);
                onRefresh();
              }}
              className="space-y-3"
            >
              <input required placeholder="Sub-Service Name *" value={subServiceForm.name} onChange={(e) => setSubServiceForm({ ...subServiceForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              <textarea rows={3} placeholder="Description" value={subServiceForm.description} onChange={(e) => setSubServiceForm({ ...subServiceForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              <select value={subServiceForm.status} onChange={(e) => setSubServiceForm({ ...subServiceForm, status: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{subServiceForm.id ? 'Update Sub-Service' : 'Save Sub-Service'}</button>
            </form>
          </ModernModal>

          <ModernDataList
            title="Reusable Parlour Sub-Services"
            subtitle="Create small work units that can be attached to a main salon service"
            rows={subServices}
            getRowId={(item) => item.id}
            searchKeys={(item) => `${item.name} ${item.description || ''}`}
            headerRight={
              <button type="button" onClick={() => { setSubServiceForm({ id: '', name: '', description: '', status: 'active' }); setSubServiceModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
                <Plus size={14} /> Add Sub-Service
              </button>
            }
            columns={[
              { key: 'name', label: 'Sub-Service', render: (item) => <div><p className="font-bold text-[#09090B] m-0">{item.name}</p><p className="text-[11px] text-zinc-500 m-0">{item.description || 'No description'}</p></div> },
              { key: 'status', label: 'Status', render: (item) => <select value={item.status || 'active'} onChange={async (e) => { await adminService.updateSubService(item.id, { status: e.target.value }); setMsg('Sub-service status updated!'); onRefresh(); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold"><option value="active">Active</option><option value="inactive">Inactive</option></select> },
              { key: 'actions', label: 'Manage', align: 'right', render: (item) => <div className="inline-flex gap-1.5"><button type="button" onClick={() => { setSubServiceForm({ id: item.id, name: item.name || '', description: item.description || '', status: item.status || 'active' }); setSubServiceModalOpen(true); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={12} /></button><button type="button" onClick={async () => { await adminService.deleteSubService(item.id); setMsg('Sub-service deleted!'); onRefresh(); }} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button></div> },
            ]}
          />
        </div>
      )}

      {sub === 'offers' && (
        <div className="space-y-4">
          <ModernModal open={offerAddOpen} onClose={() => setOfferAddOpen(false)} title="Create Beauty Offer">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.createOffer({
                ...offerForm,
                discountValue: Number(offerForm.discountValue || 0),
                minimumAmount: Number(offerForm.minimumAmount || 0),
              });
              setOfferForm({ name: '', description: '', discountType: 'percentage', discountValue: '20', minimumAmount: '500' });
              setMsg('Seasonal Offer created!');
              setOfferAddOpen(false);
              onRefresh();
            }}
            className="space-y-3"
          >
            <input required placeholder="Offer Title (e.g. Bridal 20% Off) *" value={offerForm.name} onChange={(e) => setOfferForm({ ...offerForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select value={offerForm.discountType} onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-2 text-xs">
                <option value="percentage">% Off</option>
                <option value="flat">Flat ₹</option>
              </select>
              <input required type="number" placeholder="Value" value={offerForm.discountValue} onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" placeholder="Min ₹" value={offerForm.minimumAmount} onChange={(e) => setOfferForm({ ...offerForm, minimumAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
            <textarea rows={2} placeholder="Offer Terms & Description" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Offer</button>
          </form>
          </ModernModal>

          <div>
            <ModernDataList
              title="Active Parlour Offers (CRUD)"
              rows={offers}
              getRowId={(o) => o.id}
              searchKeys={(o) => `${o.name} ${o.description || ''}`}
              headerRight={
                <button type="button" onClick={() => setOfferAddOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
                  <Plus size={14} /> Add Offer
                </button>
              }
              columns={[
                { key: 'name', label: 'Offer', render: (o) => <div><p className="font-bold text-[#09090B] m-0">{o.name}</p><p className="text-[11px] text-zinc-500 m-0">{o.description}</p></div> },
                { key: 'val', label: 'Discount', render: (o) => <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[11px] font-bold text-white">{o.discountType === 'percentage' ? `${o.discountValue}%` : `₹${o.discountValue}`} OFF</span> },
                {
                  key: 'status',
                  label: 'Status',
                  render: (o) => (
                    <select
                      aria-label={`Change status for ${o.name}`}
                      value={o.status || 'active'}
                      onChange={async (e) => {
                        const status = e.target.value;
                        try {
                          await adminService.updateOffer(o.id, { status });
                          setMsg(`${o.name} marked ${status}.`);
                          onRefresh();
                        } catch (error) {
                          setMsg(error instanceof Error ? error.message : `Could not update ${o.name} status.`);
                        }
                      }}
                      className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  ),
                },
                {
                  key: 'act',
                  label: 'Actions',
                  align: 'right',
                  render: (o) => (
                    <div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => setEditOffer({ ...o })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={12} /></button>
                      <button type="button" onClick={async () => { await adminService.deleteOffer(o.id); setMsg('Offer deleted'); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          <ModernModal open={Boolean(editOffer)} onClose={() => setEditOffer(null)} title="Update Offer">
            {editOffer && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await adminService.updateOffer(editOffer.id, {
                    name: editOffer.name,
                    description: editOffer.description || '',
                    discountValue: Number(editOffer.discountValue || 0),
                    minimumAmount: Number(editOffer.minimumAmount || 0),
                  });
                  setEditOffer(null);
                  setMsg('Offer updated!');
                  onRefresh();
                }}
                className="space-y-3"
              >
                <input required value={editOffer.name} onChange={(e) => setEditOffer({ ...editOffer, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                <div className="grid grid-cols-2 gap-2">
                  <input type="number" value={editOffer.discountValue} onChange={(e) => setEditOffer({ ...editOffer, discountValue: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                  <input type="number" value={editOffer.minimumAmount} onChange={(e) => setEditOffer({ ...editOffer, minimumAmount: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                </div>
                <textarea rows={2} value={editOffer.description || ''} onChange={(e) => setEditOffer({ ...editOffer, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
                <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Offer Changes</button>
              </form>
            )}
          </ModernModal>
        </div>
      )}

      {sub === 'coupons' && (
        <div className="space-y-4">
          <ModernModal
            open={couponModalOpen}
            onClose={() => setCouponModalOpen(false)}
            title={couponForm.id ? 'Edit Promo Coupon' : 'Create Promo Coupon'}
          >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const payload = {
                code: couponForm.code,
                description: couponForm.description,
                discountType: couponForm.discountType,
                discountValue: Number(couponForm.discountValue || 10),
                minimumAmount: Number(couponForm.minimumAmount || 0),
                maximumDiscount: Number(couponForm.maximumDiscount || 500),
                status: couponForm.status,
              };
              if (couponForm.id) {
                await adminService.updateCoupon(couponForm.id, payload);
                setMsg(`Coupon ${couponForm.code} updated.`);
              } else {
                await adminService.createCoupon(payload);
                setMsg(`Coupon ${couponForm.code} created.`);
              }
              setCouponForm({ id: '', code: '', description: '', discountType: 'percentage', discountValue: '15', minimumAmount: '999', maximumDiscount: '500', status: 'active' });
              setCouponModalOpen(false);
              onRefresh();
            }}
            className="space-y-3"
          >
            <input required placeholder="Code (e.g. KASHI20) *" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs uppercase font-bold" />
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" placeholder="Discount %" value={couponForm.discountValue} onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input type="number" placeholder="Min Order ₹" value={couponForm.minimumAmount} onChange={(e) => setCouponForm({ ...couponForm, minimumAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input placeholder="Description" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            {couponForm.id && (
              <select value={couponForm.status} onChange={(e) => setCouponForm({ ...couponForm, status: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            )}
            <div className="flex gap-2">
              <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{couponForm.id ? 'Update Coupon' : 'Save Coupon'}</button>
              <button type="button" onClick={() => setCouponModalOpen(false)} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
            </div>
          </form>
          </ModernModal>

          <div>
            <ModernDataList
              title="Active Promo Coupons"
              rows={coupons}
              getRowId={(c) => c.id}
              searchKeys={(c) => `${c.code} ${c.description || ''}`}
              headerRight={
                <button type="button" onClick={() => { setCouponForm({ id: '', code: '', description: '', discountType: 'percentage', discountValue: '15', minimumAmount: '999', maximumDiscount: '500', status: 'active' }); setCouponModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer">
                  <Plus size={14} /> Add Coupon
                </button>
              }
              columns={[
                { key: 'code', label: 'Code', render: (c) => <span className="mono-num rounded bg-[#09090B] px-2.5 py-0.5 text-xs font-bold text-white">{c.code}</span> },
                { key: 'desc', label: 'Details', render: (c) => <span className="text-xs text-zinc-600">{c.discountValue}% OFF • Min ₹{Number(c.minimumAmount || 0)}</span> },
                { key: 'status', label: 'Status', render: (c) => <select aria-label={`Change status for coupon ${c.code}`} value={c.status || 'active'} onChange={async (e) => { const status = e.target.value; try { await adminService.updateCoupon(c.id, { status }); setMsg(`Coupon ${c.code} marked ${status}.`); onRefresh(); } catch (error) { setMsg(error instanceof Error ? error.message : `Could not update coupon ${c.code}.`); } }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold text-[#09090B]"><option value="active">Active</option><option value="inactive">Inactive</option></select> },
                { key: 'actions', label: 'Actions', align: 'right', render: (c) => <div className="inline-flex items-center gap-1.5"><button type="button" aria-label={`Edit coupon ${c.code}`} onClick={() => { setCouponForm({ id: c.id, code: c.code || '', description: c.description || '', discountType: c.discountType || 'percentage', discountValue: String(Number(c.discountValue || 0)), minimumAmount: String(Number(c.minimumAmount || 0)), maximumDiscount: String(Number(c.maximumDiscount || 0)), status: c.status || 'active' }); setCouponModalOpen(true); }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-xs text-[#09090B] cursor-pointer"><Edit3 size={12} /></button><button type="button" aria-label={`Delete coupon ${c.code}`} onClick={async () => { await adminService.deleteCoupon(c.id); setMsg(`Coupon ${c.code} deleted.`); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button></div> },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. ASSIGN PRODUCT TO STAFF & USAGE HISAB PANEL
============================================================================ */
export function AdminStaffProductAssignPanel({
  products,
  staffList,
  assignedProducts,
  onRefresh,
  setMsg,
}: {
  products: any[];
  staffList: any[];
  assignedProducts: any[];
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [form, setForm] = useState({ staffId: '', productId: '', qty: '1', purpose: 'Bridal Client Kit / Studio Use' });

  return (
    <div className="grid gap-4 lg:grid-cols-12 mt-4">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await adminService.assignProductToStaff({
            staffId: form.staffId,
            productId: form.productId,
            qty: Number(form.qty || 1),
            purpose: form.purpose,
          });
          setForm({ staffId: '', productId: '', qty: '1', purpose: 'Bridal Client Kit / Studio Use' });
          setMsg('Product issued to staff & stock deducted automatically!');
          onRefresh();
        }}
        className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3 h-fit"
      >
        <h3 className="text-sm font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
          <Package size={15} /> Issue Product to Parlour Staff (Hisab)
        </h3>
        <select required value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
          <option value="">Select Staff Employee *</option>
          {staffList.map((st) => (
            <option key={st.id} value={st.id}>{st.name} ({st.designation || 'Stylist'})</option>
          ))}
        </select>
        <select required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
          <option value="">Select Beauty Product *</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.sellingPrice)} (Stock: {p.stockQuantity})</option>
          ))}
        </select>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input required type="number" min="1" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" placeholder="Qty" />
          <input value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} className="sm:col-span-2 rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" placeholder="Purpose" />
        </div>
        <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
          Assign Product &amp; Record Hisab
        </button>
      </form>

      <div className="lg:col-span-8">
        <ModernDataList
          title="Staff Product Issue & Usage Hisab"
          subtitle="Tracks every product issued to staff employees from inventory"
          rows={assignedProducts}
          getRowId={(a) => a.id}
          searchKeys={(a) => `${a.staffName} ${a.productName} ${a.purpose || ''}`}
          columns={[
            { key: 'staff', label: 'Staff & Date', render: (a) => <div><p className="font-bold text-[#09090B] m-0">{a.staffName}</p><p className="text-[11px] text-zinc-500 m-0">{a.date}</p></div> },
            { key: 'prod', label: 'Product & Valuation', render: (a) => <div><p className="font-bold text-[#09090B] m-0">{a.productName} × {a.qty}</p><p className="text-[11px] text-zinc-500 m-0">{a.purpose}</p></div> },
            {
              key: 'ret',
              label: 'Return / Undo',
              align: 'right',
              render: (a) => (
                <button
                  type="button"
                  onClick={async () => {
                    await adminService.deleteAssignedProduct(a.id);
                    setMsg('Assignment reversed & stock restored!');
                    onRefresh();
                  }}
                  className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100"
                >
                  Return Stock
                </button>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

/* ============================================================================
   3. PARLOUR HR: ATTENDANCE & SALARY HISAB PANEL
============================================================================ */
export function AdminParlourHrPanel({
  staffList,
  usersList = [],
  students = [],
  attendance,
  staffLeaves = [],
  studentLeaves = [],
  salaries,
  initialSubTab = 'staff',
  onRefresh,
  setMsg,
}: {
  staffList: any[];
  usersList?: any[];
  students?: any[];
  attendance: any[];
  staffLeaves?: any[];
  studentLeaves?: any[];
  salaries: any[];
  initialSubTab?: 'staff' | 'users' | 'attendance' | 'leaves' | 'salaries' | 'org';
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [sub, setSub] = useState<'staff' | 'users' | 'attendance' | 'leaves' | 'salaries' | 'org'>(initialSubTab);
  useEffect(() => setSub(initialSubTab), [initialSubTab]);
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    password: 'Password@123',
    role: 'STAFF',
    designation: 'Stylist',
    status: 'active',
  });
  const [staffForm, setStaffForm] = useState({ id: '', name: '', phone: '', email: '', password: 'Staff@123', designation: 'Specialist', department: 'Parlour', salary: '15000', commissionRate: '5', dateOfBirth: '', status: 'active' });
  const [salaryForm, setSalaryForm] = useState({
    staffId: '',
    month: new Date().toLocaleString('en-US', { month: 'long' }),
    year: String(new Date().getFullYear()),
    baseSalary: '',
    commissionAmount: '0',
    bonus: '0',
    deductions: '0',
    advanceDeducted: '0',
    amountPaid: '',
    paymentMethod: 'Bank Transfer',
  });
  const [salarySaving, setSalarySaving] = useState(false);
  const [salaryError, setSalaryError] = useState('');
  const parlourStaff = staffList.filter((staff) =>
    ['BEAUTY', 'PARLOUR'].includes(String(staff.businessVertical || 'BEAUTY').toUpperCase()),
  );
  const parlourStaffIds = new Set(parlourStaff.map((staff) => staff.id));
  const parlourUsers = usersList.filter(
    (u) =>
      ['BEAUTY', 'PARLOUR'].includes(String(u.targetBusiness || '').toUpperCase()) ||
      ['BEAUTY', 'PARLOUR'].includes(String(u.staffProfile?.businessVertical || '').toUpperCase()),
  );
  const parlourAttendance = attendance.filter(
    (a) =>
      parlourStaffIds.has(a.staffId) ||
      ['BEAUTY', 'PARLOUR'].includes(String(a.staff?.businessVertical || '').toUpperCase()),
  );
  const parlourSalaries = salaries.filter((salary) =>
    parlourStaffIds.has(salary.staffId) ||
    ['BEAUTY', 'PARLOUR'].includes(String(salary.staff?.businessVertical || '').toUpperCase()),
  );
  const salaryNetAmount = Math.max(
    0,
    Number(salaryForm.baseSalary || 0) +
      Number(salaryForm.commissionAmount || 0) +
      Number(salaryForm.bonus || 0) -
      Number(salaryForm.deductions || 0) -
      Number(salaryForm.advanceDeducted || 0),
  );
  const salaryAmountPaid = Number(salaryForm.amountPaid || 0);
  const salaryBalance = Math.max(0, salaryNetAmount - salaryAmountPaid);

  function updateSalaryField(field: keyof typeof salaryForm, value: string) {
    setSalaryForm((current) => ({ ...current, [field]: value }));
    setSalaryError('');
  }

  function handleSelectStaffForSalary(staffId: string) {
    const st = staffList.find((x) => x.id === staffId);
    const base = st ? String(Number(st.salary || 0)) : '';
    setSalaryForm((prev) => ({ ...prev, staffId, baseSalary: base, amountPaid: base }));
    setSalaryError('');
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'staff', label: `Parlour Staff (${parlourStaff.length})`, icon: Users },
          { id: 'users', label: `Portal Users (${parlourUsers.length})`, icon: KeyRound },
          { id: 'attendance', label: `Attendance (${parlourAttendance.length})`, icon: Clock },
          { id: 'leaves', label: 'Leave Records', icon: Calendar },
          { id: 'salaries', label: `Salary & Payslip (${parlourSalaries.length})`, icon: IndianRupee },
          { id: 'org', label: 'Branches, Roles & Holidays', icon: Building },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id as any)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {sub === 'staff' && (
        <div className="space-y-4">
          <ModernModal open={staffModalOpen} onClose={() => setStaffModalOpen(false)} title={staffForm.id ? 'Edit Staff Member' : 'Create Staff Member'}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const payload = {
                  name: staffForm.name,
                  phone: staffForm.phone,
                  email: staffForm.email,
                  designation: staffForm.designation,
                  department: staffForm.department,
                  salary: Number(staffForm.salary || 0),
                  commissionRate: Number(staffForm.commissionRate || 0),
                  dateOfBirth: staffForm.dateOfBirth || undefined,
                  businessVertical: 'BEAUTY',
                  targetBusiness: 'PARLOUR',
                  ...(staffForm.id ? {} : { password: staffForm.password || 'Staff@123' }),
                  status: staffForm.status,
                };
                if (staffForm.id) await adminService.updateStaff(staffForm.id, payload);
                else await adminService.createStaff(payload);
                setStaffModalOpen(false);
                setMsg(staffForm.id ? 'Staff updated!' : 'Parlour staff & login created!');
                setStaffForm({ id: '', name: '', phone: '', email: '', password: 'Staff@123', designation: 'Specialist', department: 'Parlour', salary: '15000', commissionRate: '5', dateOfBirth: '', status: 'active' });
                onRefresh();
              }}
              className="space-y-3"
            >
              <input required placeholder="Staff Name *" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Phone *" value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <input type="email" placeholder="Login Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              </div>
              {!staffForm.id && (
                <input type="password" placeholder="Portal Password (default Staff@123)" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              )}
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Designation" value={staffForm.designation} onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <input placeholder="Department" value={staffForm.department} onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input type="number" placeholder="Salary" value={staffForm.salary} onChange={(e) => setStaffForm({ ...staffForm, salary: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <input type="number" placeholder="Commission %" value={staffForm.commissionRate} onChange={(e) => setStaffForm({ ...staffForm, commissionRate: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <input type="date" value={staffForm.dateOfBirth} onChange={(e) => setStaffForm({ ...staffForm, dateOfBirth: e.target.value })} className="rounded-xl border border-zinc-300 px-2 py-2.5 text-xs" />
              </div>
              <select value={staffForm.status} onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs">
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{staffForm.id ? 'Update Staff' : 'Create Staff'}</button>
            </form>
          </ModernModal>

          <ModernDataList
            title="Parlour Staff Directory"
            subtitle="Create, edit, activate or remove Golden Beauty Parlour staff profiles"
            rows={parlourStaff}
            getRowId={(staff) => staff.id}
            searchKeys={(staff) => `${staff.name} ${staff.phone} ${staff.email || ''} ${staff.designation || ''}`}
            headerRight={<button type="button" onClick={() => { setStaffForm({ id: '', name: '', phone: '', email: '', password: 'Staff@123', designation: 'Specialist', department: 'Parlour', salary: '15000', commissionRate: '5', dateOfBirth: '', status: 'active' }); setStaffModalOpen(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"><Plus size={14} /> Add Staff</button>}
            columns={[
              { key: 'staff', label: 'Staff', render: (staff) => <div><p className="font-bold text-[#09090B] m-0">{staff.name}</p><p className="text-[11px] text-zinc-500 m-0">{staff.phone} • {staff.email || 'No email'}</p></div> },
              { key: 'designation', label: 'Role', render: (staff) => <span className="text-xs">{staff.designation || 'Specialist'} • {staff.department || 'Parlour'}</span> },
              { key: 'status', label: 'Status', render: (staff) => <select value={staff.status || 'active'} onChange={async (e) => { await adminService.updateStaff(staff.id, { status: e.target.value }); setMsg('Staff status updated!'); onRefresh(); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold"><option value="active">Active</option><option value="inactive">Inactive</option></select> },
              { key: 'actions', label: 'Manage', align: 'right', render: (staff) => <div className="inline-flex gap-1.5"><button type="button" onClick={() => { setStaffForm({ id: staff.id, name: staff.name || '', phone: staff.phone || '', email: staff.email || '', password: '', designation: staff.designation || 'Specialist', department: staff.department || 'Parlour', salary: String(staff.salary || 0), commissionRate: String(staff.commissionRate || 0), dateOfBirth: staff.dateOfBirth ? String(staff.dateOfBirth).slice(0, 10) : '', status: staff.status || 'active' }); setStaffModalOpen(true); }} className="rounded-lg border border-zinc-300 px-2 py-1 cursor-pointer"><Edit3 size={12} /></button><button type="button" onClick={async () => { await adminService.deleteStaff(staff.id); setMsg('Staff deleted!'); onRefresh(); }} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button></div> },
            ]}
          />
        </div>
      )}

      {sub === 'attendance' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <h3 className="text-sm font-extrabold text-[#09090B] m-0 mb-3">Daily Parlour Staff Attendance</h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {parlourStaff.map((st) => (
                <div key={st.id} className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#09090B] m-0">{st.name}</p>
                    <p className="truncate text-[10.5px] text-zinc-500 m-0">{st.designation} • {st.businessVertical}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminService.setStaffAttendanceStatus({
                          staffId: st.id,
                          date: new Date().toISOString().slice(0, 10),
                          status: 'present',
                        });
                        setMsg(`${st.name} marked present`);
                        onRefresh();
                      }}
                      className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1 text-[10px] font-bold text-emerald-700 cursor-pointer"
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminService.setStaffAttendanceStatus({
                          staffId: st.id,
                          date: new Date().toISOString().slice(0, 10),
                          status: 'absent',
                        });
                        setMsg(`${st.name} marked absent`);
                        onRefresh();
                      }}
                      className="rounded-lg bg-rose-50 border border-rose-200 px-2 py-1 text-[10px] font-bold text-rose-700 cursor-pointer"
                    >
                      Absent
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ModernDataList
            title="Parlour Employee Attendance History"
            rows={parlourAttendance}
            getRowId={(a) => a.id}
            searchKeys={(a) => `${a.staff?.name || ''} ${a.date} ${a.status}`}
            columns={[
              { key: 'emp', label: 'Employee & Date', render: (a) => <div><p className="font-bold text-[#09090B] m-0">{a.staff?.name || 'Staff'}</p><p className="text-[11px] text-zinc-500 m-0">{a.date}</p></div> },
              { key: 'in', label: 'Hours', render: (a) => <span className="mono-num text-xs text-[#09090B]">{a.workingHours || 0}h</span> },
              { key: 'st', label: 'Status', align: 'right', render: (a) => <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${a.status === 'present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>{a.status}</span> },
            ]}
          />
        </div>
      )}

      {sub === 'salaries' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (salaryAmountPaid > salaryNetAmount) {
                setSalaryError('Amount paid cannot exceed the calculated net salary.');
                return;
              }
              setSalarySaving(true);
              setSalaryError('');
              try {
                await adminService.createSalary({
                  ...salaryForm,
                  year: Number(salaryForm.year),
                  baseSalary: Number(salaryForm.baseSalary || 0),
                  commissionAmount: Number(salaryForm.commissionAmount || 0),
                  bonus: Number(salaryForm.bonus || 0),
                  deductions: Number(salaryForm.deductions || 0),
                  advanceDeducted: Number(salaryForm.advanceDeducted || 0),
                  amountPaid: salaryAmountPaid,
                  netAmount: salaryNetAmount,
                });
                setMsg('Employee salary / payslip recorded!');
                setSalaryForm({
                  staffId: '',
                  month: new Date().toLocaleString('en-US', { month: 'long' }),
                  year: String(new Date().getFullYear()),
                  baseSalary: '',
                  commissionAmount: '0',
                  bonus: '0',
                  deductions: '0',
                  advanceDeducted: '0',
                  amountPaid: '',
                  paymentMethod: 'Bank Transfer',
                });
                await onRefresh();
              } catch (error) {
                const message = error instanceof Error ? error.message : 'Unable to save salary payslip.';
                setSalaryError(message);
                setMsg(message);
              } finally {
                setSalarySaving(false);
              }
            }}
            className="lg:col-span-4 rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-2.5 h-fit"
          >
            <h3 className="text-sm font-extrabold text-[#09090B] m-0">Generate Employee Salary &amp; Hisab</h3>
            <select required value={salaryForm.staffId} onChange={(e) => handleSelectStaffForSalary(e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
              <option value="">Select Employee *</option>
              {parlourStaff.map((st) => <option key={st.id} value={st.id}>{st.name} (Base ₹{Number(st.salary || 0)})</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Month" value={salaryForm.month} onChange={(e) => updateSalaryField('month', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <input required type="number" min="2000" max="2200" placeholder="Year" value={salaryForm.year} onChange={(e) => updateSalaryField('year', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            </div>
            <input required type="number" min="0" step="0.01" placeholder="Base Salary ₹" value={salaryForm.baseSalary} onChange={(e) => updateSalaryField('baseSalary', e.target.value)} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="0" step="0.01" placeholder="Commission ₹" value={salaryForm.commissionAmount} onChange={(e) => updateSalaryField('commissionAmount', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" min="0" step="0.01" placeholder="Bonus ₹" value={salaryForm.bonus} onChange={(e) => updateSalaryField('bonus', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" min="0" step="0.01" placeholder="Deductions ₹" value={salaryForm.deductions} onChange={(e) => updateSalaryField('deductions', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
              <input type="number" min="0" step="0.01" placeholder="Advance Deduction ₹" value={salaryForm.advanceDeducted} onChange={(e) => updateSalaryField('advanceDeducted', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required type="number" min="0" step="0.01" placeholder="Amount Paid ₹ *" value={salaryForm.amountPaid} onChange={(e) => updateSalaryField('amountPaid', e.target.value)} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              <select value={salaryForm.paymentMethod} onChange={(e) => setSalaryForm({ ...salaryForm, paymentMethod: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs">
              <div className="flex justify-between"><span>Net salary</span><strong>₹{salaryNetAmount.toLocaleString('en-IN')}</strong></div>
              <div className="mt-1 flex justify-between"><span>Balance due</span><strong className={salaryBalance ? 'text-rose-600' : 'text-emerald-700'}>₹{salaryBalance.toLocaleString('en-IN')}</strong></div>
            </div>
            {salaryError && <p role="alert" className="m-0 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">{salaryError}</p>}
            <button type="submit" disabled={salarySaving} className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer disabled:cursor-not-allowed disabled:opacity-60">
              {salarySaving ? 'Saving Payslip…' : 'Save Salary Payslip'}
            </button>
          </form>

          <div className="lg:col-span-8">
            <ModernDataList
              title="Employee Salary Ledger & Payslip History"
              rows={parlourSalaries}
              getRowId={(s) => s.id}
              searchKeys={(s) => `${s.staffName} ${s.month} ${s.year} ${s.paymentStatus}`}
              columns={[
                { key: 'emp', label: 'Employee & Month', render: (s) => <div><p className="font-bold text-[#09090B] m-0">{s.staffName}</p><p className="text-[11px] text-zinc-500 m-0">{s.month} {s.year} • {s.paymentMethod}</p></div> },
                { key: 'net', label: 'Net / Paid', align: 'right', render: (s) => <div><p className="mono-num font-bold text-[#09090B] m-0">Paid ₹{Number(s.amountPaid || 0).toLocaleString('en-IN')} / ₹{Number(s.netAmount || 0).toLocaleString('en-IN')}</p><p className="text-[10.5px] text-rose-600 m-0">{Number(s.balanceRemaining) > 0 ? `Bal ₹${Number(s.balanceRemaining)}` : 'Settled'}</p></div> },
                {
                  key: 'act',
                  label: 'Action',
                  align: 'right',
                  render: (s) => (
                    <div className="inline-flex gap-1.5">
                      {Number(s.balanceRemaining) > 0 && (
                        <button type="button" onClick={async () => {
                          try {
                            await adminService.updateSalary(s.id, { amountPaid: Number(s.netAmount) });
                            setMsg('Salary balance settled');
                            await onRefresh();
                          } catch (error) {
                            const message = error instanceof Error ? error.message : 'Unable to settle salary.';
                            setSalaryError(message);
                            setMsg(message);
                          }
                        }} className="rounded-lg bg-[#09090B] border-0 px-2 py-1 text-[10px] font-bold text-white cursor-pointer">Settle</button>
                      )}
                      <button type="button" onClick={async () => {
                        try {
                          await adminService.deleteSalary(s.id);
                          await onRefresh();
                        } catch (error) {
                          const message = error instanceof Error ? error.message : 'Unable to delete salary record.';
                          setSalaryError(message);
                          setMsg(message);
                        }
                      }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      )}

      {sub === 'users' && (
        <div className="space-y-4">
          <ModernModal
            open={userModalOpen}
            onClose={() => setUserModalOpen(false)}
            title={userForm.id ? 'Edit Parlour User' : 'Create Parlour Portal User'}
            subtitle="Login access for Beauty Parlour staff, academy students or managers"
          >
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (userForm.id) {
                  await adminService.updateUser(userForm.id, {
                    name: userForm.name,
                    phone: userForm.phone,
                    role: userForm.role,
                    targetBusiness: 'PARLOUR',
                    status: userForm.status,
                    ...(userForm.password ? { password: userForm.password } : {}),
                  });
                  setMsg(`Updated user ${userForm.name}`);
                } else {
                  await adminService.createUser({
                    name: userForm.name,
                    email: userForm.email,
                    phone: userForm.phone,
                    password: userForm.password || 'Password@123',
                    role: userForm.role,
                    targetBusiness: 'PARLOUR',
                    businessVertical: 'BEAUTY',
                    designation: userForm.designation,
                  });
                  setMsg(`Created Parlour portal login for ${userForm.name}!`);
                }
                setUserModalOpen(false);
                onRefresh();
              }}
              className="space-y-3"
            >
              <input required placeholder="Full Name *" value={userForm.name} onChange={(e) => setUserForm({ ...userForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              {!userForm.id && (
                <input required type="email" placeholder="Login Email *" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
              )}
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Phone" value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
                <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs font-semibold">
                  <option value="STAFF">STAFF</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="STUDENT">STUDENT</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
              <input
                type="password"
                required={!userForm.id}
                placeholder={userForm.id ? 'New Password (optional)' : 'Password *'}
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs"
              />
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">
                {userForm.id ? 'Update User' : 'Create Parlour User'}
              </button>
            </form>
          </ModernModal>

          <ModernDataList
            title={`Golden Beauty Parlour Portal Users (${parlourUsers.length})`}
            subtitle="Login accounts for Parlour specialists, receptionists & academy students"
            rows={parlourUsers}
            getRowId={(u) => u.id}
            searchKeys={(u) => `${u.name || ''} ${u.email || ''} ${u.phone || ''} ${u.role || ''}`}
            headerRight={
              <button
                type="button"
                onClick={() => {
                  setUserForm({ id: '', name: '', email: '', phone: '', password: 'Password@123', role: 'STAFF', designation: 'Stylist', status: 'active' });
                  setUserModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] px-3.5 py-2 text-xs font-bold text-white border-0 cursor-pointer"
              >
                <KeyRound size={14} /> Add Parlour User
              </button>
            }
            columns={[
              { key: 'u', label: 'User', render: (u) => <div><p className="font-bold text-[#09090B] m-0">{u.name}</p><p className="text-[11px] text-zinc-500 m-0">{u.email} • {u.phone || 'No phone'}</p></div> },
              { key: 'r', label: 'Role', render: (u) => <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold text-white">{u.role}</span> },
              { key: 'st', label: 'Status', render: (u) => <select value={u.status || 'active'} onChange={async (e) => { await adminService.updateUser(u.id, { status: e.target.value }); setMsg(`${u.name} marked ${e.target.value}`); onRefresh(); }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[11px] font-bold"><option value="active">Active</option><option value="inactive">Inactive</option></select> },
              { key: 'act', label: 'Manage', align: 'right', render: (u) => <div className="inline-flex gap-1.5"><button type="button" onClick={() => { setUserForm({ id: u.id, name: u.name || '', email: u.email || '', phone: u.phone || '', password: '', role: u.role || 'STAFF', designation: 'Stylist', status: u.status || 'active' }); setUserModalOpen(true); }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 cursor-pointer"><Edit3 size={12} /></button><button type="button" onClick={async () => { await adminService.deleteUser(u.id); setMsg(`Removed user ${u.name}`); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer p-1"><Trash2 size={14} /></button></div> },
            ]}
          />
        </div>
      )}

      {sub === 'leaves' && (
        <AdminLeaveManagementPanel
          staffList={staffList}
          students={students}
          staffLeaves={staffLeaves}
          studentLeaves={studentLeaves}
          initialVertical="PARLOUR"
          onRefresh={onRefresh}
          setMsg={setMsg}
        />
      )}

      {sub === 'org' && (
        <AdminVerticalOrgSetupPanel
          verticalLabel="Golden Beauty Parlour"
          defaultBusiness="PARLOUR"
          setMsg={setMsg}
        />
      )}
    </div>
  );
}

/* ============================================================================
   4. APPOINTMENTS, MASTER TIME SLOTS & STAFF ASSIGNMENT PANEL
============================================================================ */
export function AdminAppointmentsSlotsPanel({
  appointments,
  staffList,
  services,
  products = [],
  customers,
  slotsConfig,
  onRefresh,
  setMsg,
}: {
  appointments: any[];
  staffList: any[];
  services: any[];
  products?: any[];
  customers: any[];
  slotsConfig: any;
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [bookModal, setBookModal] = useState(false);
  const [slotModal, setSlotModal] = useState(false);
  const [editAppointment, setEditAppointment] = useState<any | null>(null);
  const [walkForm, setWalkForm] = useState({
    customerName: '',
    customerPhone: '',
    serviceId: '',
    staffId: '',
    date: new Date().toISOString().split('T')[0],
    scheduledStartTime: '11:00 AM',
    chairOrStation: 'Station 1',
    serviceMode: 'IN_STORE',
    serviceIds: [] as string[],
    productIds: [] as string[],
  });
  const [slotForm, setSlotForm] = useState({
    slotDurationMinutes: slotsConfig?.slotDurationMinutes || 45,
    openingTime: slotsConfig?.openingTime || '09:00',
    closingTime: slotsConfig?.closingTime || '20:30',
    slotsText: Array.isArray(slotsConfig?.slots)
      ? slotsConfig.slots.join(', ')
      : '09:30 AM, 10:30 AM, 11:30 AM, 12:30 PM, 02:00 PM, 03:30 PM, 05:00 PM, 06:30 PM',
  });

  const slotsArray: string[] = Array.isArray(slotsConfig?.slots)
    ? slotsConfig.slots
    : ['10:00 AM', '11:00 AM', '12:30 PM', '02:00 PM', '04:00 PM', '05:30 PM'];

  return (
    <div className="space-y-4">
      <ModernDataList
        title="Appointments, Master Slot Timing & Live Tokens"
        subtitle="Create walk-in bookings with automatic B-1xx tokens, assign staff specialists, and configure master slots"
        rows={appointments}
        getRowId={(ap) => ap.id}
        searchKeys={(ap) => `${ap.tokenDisplay || ''} ${ap.appointmentNumber || ''} ${ap.customer?.name || ''} ${ap.customer?.phone || ''}`}
        filterOptions={[
          { value: 'pending', label: 'Pending' },
          { value: 'confirmed', label: 'Confirmed' },
          { value: 'checked_in', label: 'Checked In' },
          { value: 'working', label: 'In Service' },
          { value: 'completed', label: 'Completed' },
        ]}
        getFilterValue={(ap) => ap.status || 'pending'}
        headerRight={
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setSlotModal(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-zinc-100">
              <Clock size={14} /> Master Slot Times
            </button>
            <button type="button" onClick={() => setBookModal(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-[#09090B] border-0 px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-zinc-800">
              <Plus size={14} /> Walk-In / Book Slot
            </button>
          </div>
        }
        columns={[
          {
            key: 'token',
            label: 'Token & Customer',
            render: (ap) => (
              <div>
                <span className="mono-num rounded-md bg-[#09090B] px-2 py-0.5 text-[11px] font-extrabold text-white">
                  {ap.tokenDisplay || ap.appointmentNumber}
                </span>
                <p className="mt-1 font-bold text-[#09090B] m-0">{ap.customer?.name} ({ap.customer?.phone})</p>
                <p className="text-[11px] text-zinc-500 m-0">{ap.date} • {ap.scheduledStartTime} • {ap.chairOrStation}</p>
              </div>
            ),
          },
          {
            key: 'assign',
            label: 'Assigned Staff',
            render: (ap) => (
              <select
                value={ap.staffId || ''}
                onChange={async (e) => {
                  await adminService.assignAppointmentStaff(ap.id, { staffId: e.target.value });
                  setMsg(`Assigned staff to ${ap.tokenDisplay || ap.appointmentNumber}`);
                  onRefresh();
                }}
                className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#09090B]"
              >
                <option value="">-- Assign Stylist --</option>
                {staffList.filter((s) => s.businessVertical !== 'SOFTWARE').map((st) => (
                  <option key={st.id} value={st.id}>{st.name}</option>
                ))}
              </select>
            ),
          },
          {
            key: 'actions',
            label: 'Status & Queue Flow',
            align: 'right',
            render: (ap) => (
              <div className="inline-flex flex-wrap justify-end gap-1">
                <button type="button" onClick={() => setEditAppointment({ ...ap })} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"><Edit3 size={11} /> Edit</button>
                <button type="button" onClick={async () => { await adminService.deleteAppointment(ap.id); setMsg('Appointment deleted'); onRefresh(); }} className="rounded-lg border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={13} /></button>
                {(['confirm', 'check-in', 'start', 'complete', 'cancel'] as const).map((action) => (
                  <button
                    key={action}
                    type="button"
                    onClick={async () => {
                      await adminService.transitionAppt(ap.id, action);
                      setMsg(`Appointment ${action} updated`);
                      onRefresh();
                    }}
                    className={`rounded-lg px-2 py-1 text-[10.5px] font-bold capitalize cursor-pointer ${
                      ap.status === action ? 'bg-[#09090B] text-white border-0' : 'border border-zinc-300 bg-white text-[#09090B] hover:bg-zinc-100'
                    }`}
                  >
                    {action}
                  </button>
                ))}
              </div>
            ),
          },
        ]}
      />

      <ModernModal open={bookModal} onClose={() => setBookModal(false)} title="Create Appointment & Token Booking">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const selectedServices = services.filter((service) => walkForm.serviceIds.includes(service.id));
            const selectedProducts = products.filter((product) => walkForm.productIds.includes(product.id));
            const totalAmount = selectedServices.reduce((sum, service) => sum + Number(service.discountPrice || service.price || 0), 0)
              + selectedProducts.reduce((sum, product) => sum + Number(product.sellingPrice || 0), 0);
            await adminService.createAppointment({
              ...walkForm,
              services: selectedServices.map((service) => ({ id: service.id, name: service.name, price: Number(service.discountPrice || service.price || 0) })),
              products: selectedProducts.map((product) => ({ id: product.id, name: product.name, price: Number(product.sellingPrice || 0) })),
              totalAmount,
            });
            setWalkForm({ customerName: '', customerPhone: '', serviceId: '', staffId: '', date: new Date().toISOString().split('T')[0], scheduledStartTime: '11:00 AM', chairOrStation: 'Station 1', serviceMode: 'IN_STORE', serviceIds: [], productIds: [] });
            setBookModal(false);
            setMsg('Appointment booked & live token B-xxx assigned!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-2 gap-2.5">
            <input required list="walk-custs" placeholder="Customer Name *" value={walkForm.customerName} onChange={(e) => setWalkForm({ ...walkForm, customerName: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input required placeholder="Customer Phone *" value={walkForm.customerPhone} onChange={(e) => setWalkForm({ ...walkForm, customerPhone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <datalist id="walk-custs">{customers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
          </div>
          <div className="grid gap-2 rounded-xl border border-zinc-200 p-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#09090B]">Select Services</p>
              <div className="max-h-28 space-y-1.5 overflow-y-auto">
                {services.filter((service) => service.status !== 'inactive').map((service) => (
                  <label key={service.id} className="flex items-center gap-2 text-[11px] text-zinc-700">
                    <input type="checkbox" checked={walkForm.serviceIds.includes(service.id)} onChange={(e) => setWalkForm({ ...walkForm, serviceIds: e.target.checked ? [...walkForm.serviceIds, service.id] : walkForm.serviceIds.filter((id) => id !== service.id) })} />
                    {service.name} — ₹{Number(service.discountPrice || service.price)}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-xs font-bold text-[#09090B]">Add Products</p>
              <div className="max-h-28 space-y-1.5 overflow-y-auto">
                {products.filter((product) => product.status !== 'inactive' && Number(product.stockQuantity || 0) > 0).map((product) => (
                  <label key={product.id} className="flex items-center gap-2 text-[11px] text-zinc-700">
                    <input type="checkbox" checked={walkForm.productIds.includes(product.id)} onChange={(e) => setWalkForm({ ...walkForm, productIds: e.target.checked ? [...walkForm.productIds, product.id] : walkForm.productIds.filter((id) => id !== product.id) })} />
                    {product.name} — ₹{Number(product.sellingPrice)}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <select value={walkForm.staffId} onChange={(e) => setWalkForm({ ...walkForm, staffId: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="">Assign Staff (Optional)</option>
              {staffList.filter((s) => s.businessVertical !== 'SOFTWARE').map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
            </select>
            <select value={walkForm.scheduledStartTime} onChange={(e) => setWalkForm({ ...walkForm, scheduledStartTime: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              {slotsArray.map((sl) => <option key={sl} value={sl}>{sl}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input type="date" value={walkForm.date} onChange={(e) => setWalkForm({ ...walkForm, date: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select value={walkForm.serviceMode} onChange={(e) => setWalkForm({ ...walkForm, serviceMode: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="IN_STORE">In-Salon Studio</option>
              <option value="HOME">Home Visit</option>
            </select>
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Confirm &amp; Generate Token</button>
        </form>
      </ModernModal>

      <ModernModal open={Boolean(editAppointment)} onClose={() => setEditAppointment(null)} title="Edit / Reschedule Appointment">
        {editAppointment && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await adminService.updateAppointment(editAppointment.id, {
                date: editAppointment.date,
                scheduledStartTime: editAppointment.scheduledStartTime,
                chairOrStation: editAppointment.chairOrStation,
                staffId: editAppointment.staffId || null,
                notes: editAppointment.notes || '',
                status: editAppointment.status,
              });
              setEditAppointment(null);
              setMsg('Appointment updated!');
              onRefresh();
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-2 gap-2">
              <input type="date" value={editAppointment.date || ''} onChange={(e) => setEditAppointment({ ...editAppointment, date: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
              <select value={editAppointment.scheduledStartTime || ''} onChange={(e) => setEditAppointment({ ...editAppointment, scheduledStartTime: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs">
                {slotsArray.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
              </select>
            </div>
            <select value={editAppointment.staffId || ''} onChange={(e) => setEditAppointment({ ...editAppointment, staffId: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs">
              <option value="">Unassigned</option>
              {staffList.filter((staff) => staff.businessVertical !== 'SOFTWARE').map((staff) => <option key={staff.id} value={staff.id}>{staff.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input value={editAppointment.chairOrStation || ''} onChange={(e) => setEditAppointment({ ...editAppointment, chairOrStation: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
              <select value={editAppointment.status || 'pending'} onChange={(e) => setEditAppointment({ ...editAppointment, status: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2 text-xs">
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="checked_in">Checked In</option>
                <option value="working">In Service</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <textarea rows={2} placeholder="Appointment notes" value={editAppointment.notes || ''} onChange={(e) => setEditAppointment({ ...editAppointment, notes: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
            <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Appointment</button>
          </form>
        )}
      </ModernModal>

      <ModernModal open={slotModal} onClose={() => setSlotModal(false)} title="Configure Master Booking Time Slots">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const slots = slotForm.slotsText.split(',').map((s: string) => s.trim()).filter(Boolean);
            await adminService.updateSlots({
              slotDurationMinutes: Number(slotForm.slotDurationMinutes || 45),
              openingTime: slotForm.openingTime,
              closingTime: slotForm.closingTime,
              slots,
            });
            setSlotModal(false);
            setMsg('Master Time Slots updated!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="text-[10.5px] font-bold block mb-1">Slot Min</label>
              <input type="number" value={slotForm.slotDurationMinutes} onChange={(e) => setSlotForm({ ...slotForm, slotDurationMinutes: Number(e.target.value) })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="text-[10.5px] font-bold block mb-1">Opening</label>
              <input value={slotForm.openingTime} onChange={(e) => setSlotForm({ ...slotForm, openingTime: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="text-[10.5px] font-bold block mb-1">Closing</label>
              <input value={slotForm.closingTime} onChange={(e) => setSlotForm({ ...slotForm, closingTime: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="text-[10.5px] font-bold block mb-1">Comma-Separated Slot Timings</label>
            <textarea rows={3} value={slotForm.slotsText} onChange={(e) => setSlotForm({ ...slotForm, slotsText: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2 text-xs" />
          </div>
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">Save Master Slots</button>
        </form>
      </ModernModal>
    </div>
  );
}

/* ============================================================================
   5. FULL PARLOUR ACADEMY, STUDENT COURSES, PRACTICALS, PRODUCTS, FEES, CERTS & ATTENDANCE
============================================================================ */
export function AdminAcademyFullPanel({
  students,
  plans,
  courses,
  services,
  products,
  certificates,
  studentAttendances,
  initialSubTab = 'students',
  onRefresh,
  setMsg,
}: {
  students: any[];
  plans: any[];
  courses: any[];
  services: any[];
  products: any[];
  certificates: any[];
  studentAttendances: any[];
  initialSubTab?: 'students' | 'courses' | 'attendance' | 'certificates';
  onRefresh: () => void;
  setMsg: (m: string) => void;
}) {
  const [sub, setSub] = useState<'students' | 'courses' | 'attendance' | 'certificates'>(initialSubTab);
  useEffect(() => setSub(initialSubTab), [initialSubTab]);
  const [selectedId, setSelectedId] = useState<string>(students[0]?.id || '');
  const [stuModal, setStuModal] = useState(false);
  const [planModal, setPlanModal] = useState(false);
  const [courseModal, setCourseModal] = useState(false);
  const [courseForm, setCourseForm] = useState({ id: '', name: '', category: 'Beauty Academy', duration: '3', durationUnit: 'months', totalClasses: '36', fee: '25000', description: '', status: 'active', serviceIds: [] as string[] });
  const [stuForm, setStuForm] = useState({ id: '', name: '', phone: '', email: '', dateOfBirth: '', vertical: 'PARLOUR', course: 'Basic & Advanced Beauty Mastery', totalAmount: '25000', paidAmount: '5000', status: 'active' });
  const [planForm, setPlanForm] = useState({ id: '', name: '', tier: 'Basic', price: '15000', durationMonths: '3', quotasText: 'Hair Spa:5, Cleanups & Facial:6, Bridal Makeup:4', description: '', imageUrl: '', features: [] as string[], status: 'active' });
  const [assignPlanId, setAssignPlanId] = useState('');
  const [assignProductForm, setAssignProductForm] = useState({ productId: '', qty: '1', notes: 'Practical Student Kit' });
  const [feeForm, setFeeForm] = useState({ amount: '', paymentMethod: 'upi', notes: 'Installment Fee' });
  const [certForm, setCertForm] = useState({ courseName: '', grade: 'A+' });

  const selectedStudent = students.find((s) => s.id === selectedId) || students[0] || null;
  const studentQuotas: any[] = Array.isArray(selectedStudent?.serviceQuotas) ? selectedStudent.serviceQuotas : [];
  const studentLogs: any[] = Array.isArray(selectedStudent?.liveClassLogs) ? selectedStudent.liveClassLogs : [];
  const studentKit: any[] = Array.isArray(selectedStudent?.assignedProducts) ? selectedStudent.assignedProducts : [];
  const totalFee = Number(selectedStudent?.totalAmount || 0);
  const paidFee = Number(selectedStudent?.paidAmount || 0);
  const balanceFee = Math.max(0, totalFee - paidFee);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'students', label: `Students Practicals, Fees & Kits (${students.length})`, icon: UserCheck },
          { id: 'courses', label: `Parlour Courses & Quotas (${plans.length + courses.length})`, icon: BookOpen },
          { id: 'attendance', label: `Student Attendance (${studentAttendances.length})`, icon: Clock },
          { id: 'certificates', label: `Issued Certificates (${certificates.length})`, icon: Award },
        ].map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id as any)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                active ? 'border-0 bg-[#09090B] text-white' : 'border border-zinc-300 bg-white text-[#09090B]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {sub === 'students' && (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Student List & Enroll */}
          <div className="lg:col-span-5 rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-3 h-fit">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#09090B] m-0">Select Student ({students.length})</h3>
              <button type="button" onClick={() => { setStuForm({ id: '', name: '', phone: '', email: '', dateOfBirth: '', vertical: 'PARLOUR', course: 'Basic & Advanced Beauty Mastery', totalAmount: '25000', paidAmount: '5000', status: 'active' }); setStuModal(true); }} className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] border-0 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer">
                <Plus size={12} /> Enroll Student
              </button>
            </div>
            <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1">
              {students.map((st) => {
                const active = selectedStudent?.id === st.id;
                const bal = Math.max(0, Number(st.totalAmount || 0) - Number(st.paidAmount || 0));
                const status = String(st.status || 'active').toLowerCase();
                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border p-3 transition ${
                      active ? 'border-[#09090B] bg-[#09090B] text-white' : 'border-zinc-200 bg-[#F8F5F0] text-[#09090B]'
                    }`}
                  >
                    <button type="button" onClick={() => setSelectedId(st.id)} className="w-full border-0 bg-transparent p-0 text-left cursor-pointer">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-extrabold ${active ? 'text-white' : 'text-[#09090B]'}`}>{st.name}</span>
                        <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-[#09090B]">{st.vertical}</span>
                      </div>
                      <p className={`text-[11px] mt-0.5 m-0 ${active ? 'text-zinc-300' : 'text-zinc-600'}`}>{st.planName || st.course}</p>
                      <p className={`text-[10.5px] mt-1 m-0 mono-num ${active ? 'text-zinc-200' : 'text-zinc-500'}`}>
                        Paid ₹{Number(st.paidAmount || 0).toLocaleString('en-IN')} • Bal ₹{bal.toLocaleString('en-IN')}
                      </p>
                    </button>
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-zinc-200/60 pt-2">
                      <select
                        aria-label={`Change status for ${st.name}`}
                        value={status}
                        onChange={async (e) => {
                          const nextStatus = e.target.value;
                          try {
                            await adminService.updateStudent(st.id, { status: nextStatus });
                            setMsg(`${st.name} marked ${nextStatus}.`);
                            onRefresh();
                          } catch (error) {
                            setMsg(error instanceof Error ? error.message : `Could not update ${st.name}'s status.`);
                          }
                        }}
                        className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B]"
                      >
                        {!['active', 'inactive'].includes(status) && <option value={status}>{status}</option>}
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                      <div className="flex items-center gap-1.5">
                        <button type="button" aria-label={`Edit ${st.name}`} onClick={() => { setStuForm({ id: st.id, name: st.name || '', phone: st.phone || '', email: st.email || '', dateOfBirth: st.dateOfBirth || '', vertical: st.vertical || 'PARLOUR', course: st.course || st.planName || '', totalAmount: String(Number(st.totalAmount || 0)), paidAmount: String(Number(st.paidAmount || 0)), status }); setStuModal(true); }} className="rounded-lg border border-zinc-300 bg-white px-2 py-1 text-[10.5px] font-bold text-[#09090B] cursor-pointer"><Edit3 size={12} /></button>
                        <button type="button" aria-label={`Delete ${st.name}`} onClick={async () => { await adminService.deleteStudent(st.id); setMsg(`Student ${st.name} deleted.`); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Student Practical Quotas, Product Kit, Fees & Certificate Console */}
          <div className="lg:col-span-7 space-y-4">
            {selectedStudent ? (
              <>
                {/* Assign Course Plan */}
                <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#09090B] m-0">{selectedStudent.name}</h3>
                      <p className="text-xs text-zinc-500 m-0">{selectedStudent.phone} • Course: {selectedStudent.planName || selectedStudent.course}</p>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.setStudentAttendanceStatus({
                            studentId: selectedStudent.id,
                            date: new Date().toISOString().slice(0, 10),
                            status: 'present',
                          });
                          setMsg(`${selectedStudent.name} marked present`);
                          onRefresh();
                        }}
                        className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 cursor-pointer"
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.setStudentAttendanceStatus({
                            studentId: selectedStudent.id,
                            date: new Date().toISOString().slice(0, 10),
                            status: 'absent',
                          });
                          setMsg(`${selectedStudent.name} marked absent`);
                          onRefresh();
                        }}
                        className="rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 cursor-pointer"
                      >
                        Absent
                      </button>
                    </div>
                  </div>

                  {/* Assign Parlour Plan / Course */}
                  <div className="flex flex-wrap gap-2 items-center">
                    <select value={assignPlanId} onChange={(e) => setAssignPlanId(e.target.value)} className="flex-1 rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                      <option value="">Assign / Change Course Plan (Basic / Advance)...</option>
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>[{p.tier}] {p.name} — ₹{Number(p.price)}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!assignPlanId}
                      onClick={async () => {
                        await adminService.assignStudentPlan(selectedStudent.id, { planId: assignPlanId });
                        setMsg('Course plan & service limits assigned!');
                        onRefresh();
                      }}
                      className="rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                    >
                      Assign Course Plan
                    </button>
                  </div>

                  {/* Service Limits + Unlimited Practical Logging */}
                  <div>
                    <p className="text-xs font-extrabold text-[#09090B] mb-2">
                      Course Service Limits &amp; Live Practical Sessions (Supports Extra Over-Limit Practice)
                    </p>
                    {studentQuotas.length === 0 ? (
                      <p className="text-xs text-zinc-500">No service quotas loaded yet — assign a Course Plan above.</p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {studentQuotas.map((q, idx) => (
                          <div key={idx} className="rounded-xl border border-zinc-200 bg-[#F8F5F0] p-3 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-[#09090B] m-0">{q.serviceName}</p>
                              <p className="text-[10.5px] text-zinc-600 m-0">
                                Limit: {q.totalLimit} • Used: {q.usedCount} • Left: <strong>{q.remainingLimit}</strong>
                                {Number(q.extraPracticalCount || 0) > 0 && (
                                  <span className="ml-1 text-amber-700 font-extrabold">(+{q.extraPracticalCount} Extra)</span>
                                )}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await adminService.deductStudentService(selectedStudent.id, { serviceName: q.serviceName });
                                setMsg(`Logged +1 practical for ${q.serviceName}`);
                                onRefresh();
                              }}
                              className={`shrink-0 rounded-lg border-0 px-2.5 py-1.5 text-[10.5px] font-bold cursor-pointer ${
                                Number(q.remainingLimit) > 0 ? 'bg-[#09090B] text-white' : 'bg-amber-600 text-white'
                              }`}
                            >
                              {Number(q.remainingLimit) > 0 ? '+1 Practical' : '+1 Extra'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {studentLogs.length > 0 && (
                      <div className="mt-2.5 max-h-24 overflow-y-auto text-[11px] text-zinc-600 space-y-1">
                        {studentLogs.slice(0, 4).map((l: any) => (
                          <div key={l.id} className="flex justify-between border-b border-zinc-100 pb-0.5">
                            <span>{l.serviceName} ({l.isExtraPractical ? 'Extra Over-Limit' : 'Quota'})</span>
                            <span>{l.trainerName}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Assign Product Kit + Student Fees/Advance */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-2.5">
                    <h4 className="text-xs font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                      <Package size={14} /> Issue Kit Product ({studentKit.length} issued)
                    </h4>
                    <select value={assignProductForm.productId} onChange={(e) => setAssignProductForm({ ...assignProductForm, productId: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
                      <option value="">Select Product SKU...</option>
                      {products.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.sellingPrice)} (Stock {p.stockQuantity})</option>)}
                    </select>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="number" min="1" value={assignProductForm.qty} onChange={(e) => setAssignProductForm({ ...assignProductForm, qty: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" placeholder="Qty" />
                      <button
                        type="button"
                        disabled={!assignProductForm.productId}
                        onClick={async () => {
                          await adminService.assignStudentProduct(selectedStudent.id, { productId: assignProductForm.productId, qty: Number(assignProductForm.qty || 1), notes: assignProductForm.notes });
                          setMsg('Kit product issued to student & stock deducted!');
                          onRefresh();
                        }}
                        className="sm:col-span-2 rounded-xl bg-[#09090B] border-0 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                      >
                        Issue Kit Product
                      </button>
                    </div>
                    {studentKit.length > 0 && (
                      <div className="max-h-24 overflow-y-auto text-[11px] space-y-1">
                        {studentKit.slice(0, 4).map((k: any) => (
                          <div key={k.id} className="flex justify-between text-zinc-600">
                            <span>{k.productName} × {k.qty}</span>
                            <span className="font-bold text-[#09090B]">₹{Number(k.totalValue || 0)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fees / Advance / Balance Due */}
                  <div className="rounded-2xl border border-[#E6E0D5] bg-white p-4 space-y-2.5">
                    <h4 className="text-xs font-extrabold text-[#09090B] m-0 flex items-center gap-1.5">
                      <IndianRupee size={14} /> Fees, Advance &amp; Balance Hisab
                    </h4>
                    <div className="grid grid-cols-3 gap-1.5 text-center rounded-xl bg-[#F8F5F0] p-2 text-[11px]">
                      <div><span className="text-zinc-500 block">Total</span><strong>₹{totalFee.toLocaleString('en-IN')}</strong></div>
                      <div><span className="text-emerald-700 block">Paid/Adv</span><strong className="text-emerald-700">₹{paidFee.toLocaleString('en-IN')}</strong></div>
                      <div><span className="text-rose-700 block">Balance</span><strong className="text-rose-700">₹{balanceFee.toLocaleString('en-IN')}</strong></div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input type="number" placeholder="Pay ₹" value={feeForm.amount} onChange={(e) => setFeeForm({ ...feeForm, amount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs" />
                      <select value={feeForm.paymentMethod} onChange={(e) => setFeeForm({ ...feeForm, paymentMethod: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2 py-2 text-xs">
                        <option value="upi">UPI</option>
                        <option value="cash">Cash</option>
                      </select>
                      <button
                        type="button"
                        disabled={!feeForm.amount}
                        onClick={async () => {
                          await adminService.recordStudentPayment(selectedStudent.id, { amount: Number(feeForm.amount), paymentMethod: feeForm.paymentMethod, notes: feeForm.notes });
                          setFeeForm({ ...feeForm, amount: '' });
                          setMsg('Fee payment receipt recorded!');
                          onRefresh();
                        }}
                        className="rounded-xl bg-[#09090B] border-0 py-2 text-xs font-bold text-white cursor-pointer disabled:opacity-40"
                      >
                        Collect ₹
                      </button>
                    </div>

                    {/* Quick Issue Certificate */}
                    <div className="border-t border-zinc-100 pt-2 flex gap-2">
                      <input placeholder="Grade (A+)" value={certForm.grade} onChange={(e) => setCertForm({ ...certForm, grade: e.target.value })} className="w-20 rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-xs" />
                      <button
                        type="button"
                        onClick={async () => {
                          await adminService.issueCertificate(selectedStudent.id, { courseName: certForm.courseName || selectedStudent.course, grade: certForm.grade });
                          setMsg(`Certificate issued for ${selectedStudent.name}!`);
                          onRefresh();
                        }}
                        className="flex-1 rounded-xl border border-[#09090B] bg-white py-1.5 text-xs font-bold text-[#09090B] cursor-pointer hover:bg-[#09090B] hover:text-white"
                      >
                        Issue Certificate
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-[#E6E0D5] bg-white p-8 text-center text-xs text-zinc-500">
                Enroll a student to manage quotas, kits, fees, attendance &amp; certificates.
              </div>
            )}
          </div>
        </div>
      )}

      {sub === 'courses' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#09090B] m-0">Parlour Course Plans &amp; Per-Service Practical Limits ({plans.length})</h3>
                <p className="text-xs text-zinc-500 m-0">Create Basic / Advanced / Master Pro courses with included practical session quotas</p>
              </div>
              <button type="button" onClick={() => { setPlanForm({ id: '', name: '', tier: 'Basic', price: '15000', durationMonths: '3', quotasText: 'Hair Spa:5, Cleanups & Facial:6, Bridal Makeup:4', description: '', imageUrl: '', features: [], status: 'active' }); setPlanModal(true); }} className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] border-0 px-4 py-2 text-xs font-bold text-white cursor-pointer">
                <Plus size={14} /> New Course Plan
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {plans.map((pl) => (
                <div key={pl.id} className="rounded-2xl border border-zinc-200 bg-[#F8F5F0] p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <strong className="text-[#09090B]">{pl.name}</strong>
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => {
                        const quotas = (Array.isArray(pl.includedServices) ? pl.includedServices : []).map((sv: any) => `${sv.serviceName || sv.name || ''}:${sv.limit ?? sv.totalLimit ?? 5}`).join(', ');
                        setPlanForm({ id: pl.id, name: pl.name || '', tier: pl.tier || 'Basic', price: String(pl.price || 0), durationMonths: String(pl.durationMonths || 3), quotasText: quotas, description: pl.description || '', imageUrl: pl.imageUrl || '', features: Array.isArray(pl.features) ? pl.features : [], status: pl.status || 'active' });
                        setPlanModal(true);
                      }} className="border border-zinc-300 rounded-lg bg-white px-2 py-1 text-[10.5px] font-bold cursor-pointer"><Edit3 size={12} /></button>
                      <button type="button" onClick={async () => { await adminService.deleteParlourPlan(pl.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-zinc-600">{pl.tier} • {pl.durationMonths} Months • ₹{Number(pl.price).toLocaleString('en-IN')}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {(Array.isArray(pl.includedServices) ? pl.includedServices : []).map((sv: any, idx: number) => (
                      <span key={idx} className="rounded-md bg-white border border-zinc-200 px-2 py-0.5 text-[10.5px] font-bold text-[#09090B]">
                        {sv.serviceName}: {sv.limit}x
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E6E0D5] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#09090B] m-0">Parlour Course Catalog ({courses.length})</h3>
                <p className="text-xs text-zinc-500 m-0">Create courses, assign fees and status, and choose them during student enrollment</p>
              </div>
              <button type="button" onClick={() => { setCourseForm({ id: '', name: '', category: 'Beauty Academy', duration: '3', durationUnit: 'months', totalClasses: '36', fee: '25000', description: '', status: 'active', serviceIds: [] }); setCourseModal(true); }} className="inline-flex items-center gap-1 rounded-xl bg-[#09090B] px-4 py-2 text-xs font-bold text-white border-0 cursor-pointer"><Plus size={14} /> New Course</button>
            </div>
            <ModernDataList
              title=""
              rows={courses.filter((course) => course.vertical === 'PARLOUR' || !course.vertical)}
              getRowId={(course) => course.id}
              searchKeys={(course) => `${course.name} ${course.category || ''}`}
              columns={[
                { key: 'name', label: 'Course', render: (course) => <div><p className="font-bold text-[#09090B] m-0">{course.name}</p><p className="text-[11px] text-zinc-500 m-0">{course.category} • {course.duration} {course.durationUnit} • {course.totalClasses} classes</p></div> },
                { key: 'fee', label: 'Fee', align: 'right', render: (course) => <span className="mono-num font-extrabold">₹{Number(course.fee || 0).toLocaleString('en-IN')}</span> },
                { key: 'status', label: 'Status', render: (course) => <select value={course.status || 'active'} onChange={async (e) => { await adminService.updateCourse(course.id, { status: e.target.value }); setMsg('Course status updated!'); onRefresh(); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold"><option value="active">Active</option><option value="inactive">Inactive</option></select> },
                { key: 'actions', label: 'Manage', align: 'right', render: (course) => <div className="inline-flex gap-1.5"><button type="button" onClick={() => { setCourseForm({ id: course.id, name: course.name || '', category: course.category || 'Beauty Academy', duration: String(course.duration || 3), durationUnit: course.durationUnit || 'months', totalClasses: String(course.totalClasses || 36), fee: String(course.fee || 0), description: course.description || '', status: course.status || 'active', serviceIds: Array.isArray(course.serviceIds) ? course.serviceIds : [] }); setCourseModal(true); }} className="rounded-lg border border-zinc-300 px-2 py-1 text-[11px] font-bold cursor-pointer"><Edit3 size={12} /></button><button type="button" onClick={async () => { await adminService.deleteCourse(course.id); setMsg('Course deleted!'); onRefresh(); }} className="border-0 bg-transparent p-1 text-rose-600 cursor-pointer"><Trash2 size={14} /></button></div> },
              ]}
            />
          </div>
          <ModernModal open={courseModal} onClose={() => setCourseModal(false)} title={courseForm.id ? 'Edit Parlour Course' : 'Create Parlour Course'}>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const payload = { name: courseForm.name, category: courseForm.category, duration: Number(courseForm.duration), durationUnit: courseForm.durationUnit, totalClasses: Number(courseForm.totalClasses), fee: Number(courseForm.fee), description: courseForm.description, vertical: 'PARLOUR', status: courseForm.status, serviceIds: courseForm.serviceIds };
              if (courseForm.id) await adminService.updateCourse(courseForm.id, payload); else await adminService.createCourse(payload);
              setCourseModal(false);
              setMsg(courseForm.id ? 'Course updated!' : 'Course created!');
              onRefresh();
            }} className="space-y-3">
              <input required placeholder="Course Name *" value={courseForm.name} onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              <input placeholder="Category" value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              <div className="grid grid-cols-3 gap-2">
                <input type="number" min="1" placeholder="Duration" value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <select value={courseForm.durationUnit} onChange={(e) => setCourseForm({ ...courseForm, durationUnit: e.target.value })} className="rounded-xl border border-zinc-300 px-2 py-2.5 text-xs"><option value="months">Months</option><option value="weeks">Weeks</option><option value="days">Days</option></select>
                <input type="number" min="1" placeholder="Classes" value={courseForm.totalClasses} onChange={(e) => setCourseForm({ ...courseForm, totalClasses: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" min="0" placeholder="Course Fee" value={courseForm.fee} onChange={(e) => setCourseForm({ ...courseForm, fee: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
                <select value={courseForm.status} onChange={(e) => setCourseForm({ ...courseForm, status: e.target.value })} className="rounded-xl border border-zinc-300 px-3 py-2.5 text-xs"><option value="active">Active</option><option value="inactive">Inactive</option></select>
              </div>
              <textarea rows={3} placeholder="Description" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 px-3 py-2.5 text-xs" />
              {services.length > 0 && (
                <div className="rounded-xl border border-zinc-200 p-3">
                  <p className="mb-2 text-xs font-bold text-[#09090B]">Assign Salon Services Covered in Course</p>
                  <div className="grid max-h-32 grid-cols-2 gap-2 overflow-y-auto">
                    {services.filter((service) => service.status !== 'inactive').map((service) => (
                      <label key={service.id} className="flex items-center gap-2 text-[11px] text-zinc-700">
                        <input type="checkbox" checked={courseForm.serviceIds.includes(service.id)} onChange={(e) => setCourseForm({ ...courseForm, serviceIds: e.target.checked ? [...courseForm.serviceIds, service.id] : courseForm.serviceIds.filter((id) => id !== service.id) })} />
                        {service.name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{courseForm.id ? 'Update Course' : 'Save Course'}</button>
            </form>
          </ModernModal>
        </div>
      )}

      {sub === 'attendance' && (
        <div className="space-y-4">
          <ModernDataList
            title="Student Attendance Ledger"
            rows={studentAttendances}
            getRowId={(a) => a.id}
            searchKeys={(a) => `${a.student?.name || ''} ${a.date} ${a.status}`}
            columns={[
              { key: 'stu', label: 'Student & Date', render: (a) => <div><p className="font-bold text-[#09090B] m-0">{a.student?.name || 'Student'}</p><p className="text-[11px] text-zinc-500 m-0">{a.date} • {a.student?.course}</p></div> },
              { key: 'tm', label: 'Hours Attended', render: (a) => <span className="mono-num text-xs">{a.hoursAttended || 0}h</span> },
              { key: 'st', label: 'Status', align: 'right', render: (a) => <span className="rounded-full bg-[#09090B] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">{a.status}</span> },
            ]}
          />
        </div>
      )}

      {sub === 'certificates' && (
        <ModernDataList
          title="Issued Parlour Academy Certificates"
          rows={certificates}
          getRowId={(c) => c.id}
          searchKeys={(c) => `${c.certificateNumber} ${c.studentName} ${c.courseName}`}
          columns={[
            { key: 'num', label: 'Certificate #', render: (c) => <span className="mono-num rounded bg-[#09090B] px-2 py-0.5 text-xs font-bold text-white">{c.certificateNumber}</span> },
            { key: 'stu', label: 'Student & Course', render: (c) => <div><p className="font-bold text-[#09090B] m-0">{c.studentName}</p><p className="text-[11px] text-zinc-500 m-0">{c.courseName} • Grade: {c.grade}</p></div> },
            { key: 'del', label: 'Revoke', align: 'right', render: (c) => <button type="button" onClick={async () => { await adminService.deleteCertificate(c.id); onRefresh(); }} className="border-0 bg-transparent text-rose-600 cursor-pointer"><Trash2 size={14} /></button> },
          ]}
        />
      )}

      <ModernModal open={stuModal} onClose={() => setStuModal(false)} title={stuForm.id ? 'Edit Student / Trainee' : 'Enroll Student / Trainee'}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const payload = {
              name: stuForm.name,
              phone: stuForm.phone,
              email: stuForm.email,
              dateOfBirth: stuForm.dateOfBirth || undefined,
              vertical: stuForm.vertical,
              course: stuForm.course,
              enrolledCourses: stuForm.course ? [stuForm.course] : [],
              totalAmount: Number(stuForm.totalAmount || 0),
              paidAmount: Number(stuForm.paidAmount || 0),
              ...(stuForm.id ? { status: stuForm.status } : {}),
            };
            if (stuForm.id) {
              await adminService.updateStudent(stuForm.id, payload);
              setMsg(`Student ${stuForm.name} updated.`);
            } else {
              await adminService.createStudent(payload);
              setMsg('Student enrolled!');
            }
            setStuForm({ id: '', name: '', phone: '', email: '', dateOfBirth: '', vertical: 'PARLOUR', course: 'Basic & Advanced Beauty Mastery', totalAmount: '25000', paidAmount: '5000', status: 'active' });
            setStuModal(false);
            onRefresh();
          }}
          className="space-y-3"
        >
          <input required placeholder="Student Name *" value={stuForm.name} onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="grid grid-cols-2 gap-2">
            <input required placeholder="Phone *" value={stuForm.phone} onChange={(e) => setStuForm({ ...stuForm, phone: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <select value={stuForm.vertical} onChange={(e) => setStuForm({ ...stuForm, vertical: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
              <option value="PARLOUR">Beauty Parlour</option>
              <option value="COMPUTER">Computer Course</option>
              <option value="SOFTWARE">Software Intern</option>
            </select>
          </div>
          <select required value={stuForm.course} onChange={(e) => setStuForm({ ...stuForm, course: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs">
            <option value="">Select Assigned Course *</option>
            {courses.filter((course) => course.status !== 'inactive').map((course) => (
              <option key={course.id} value={course.name}>{course.name} — ₹{Number(course.fee || 0)}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="email" placeholder="Student Email" value={stuForm.email} onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <div>
              <label className="block text-[10px] font-bold text-zinc-500 mb-0.5">Date of Birth</label>
              <input type="date" value={stuForm.dateOfBirth} onChange={(e) => setStuForm({ ...stuForm, dateOfBirth: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" placeholder="Total Fee ₹" value={stuForm.totalAmount} onChange={(e) => setStuForm({ ...stuForm, totalAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="Advance Paid ₹" value={stuForm.paidAmount} onChange={(e) => setStuForm({ ...stuForm, paidAmount: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{stuForm.id ? 'Update Student' : 'Save Enrollment'}</button>
            <button type="button" onClick={() => setStuModal(false)} className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-xs font-bold text-[#09090B] cursor-pointer">Cancel</button>
          </div>
        </form>
      </ModernModal>

      <ModernModal open={planModal} onClose={() => setPlanModal(false)} title={planForm.id ? 'Edit Parlour Course Plan & Service Limits' : 'Create Parlour Course Plan & Service Limits'}>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const includedServices = planForm.quotasText
              .split(',')
              .map((pair) => {
                const [serviceName, limit] = pair.split(':').map((x) => x.trim());
                return serviceName ? { serviceName, limit: Number(limit || 5) } : null;
              })
              .filter(Boolean);
            const payload = {
              name: planForm.name,
              tier: planForm.tier,
              price: Number(planForm.price || 0),
              durationMonths: Number(planForm.durationMonths || 3),
              description: planForm.description,
              imageUrl: planForm.imageUrl,
              features: planForm.features,
              includedServices,
              status: planForm.status,
            };
            if (planForm.id) await adminService.updateParlourPlan(planForm.id, payload);
            else await adminService.createParlourPlan(payload);
            setPlanForm({ id: '', name: '', tier: 'Basic', price: '15000', durationMonths: '3', quotasText: 'Hair Spa:5, Cleanups & Facial:6', description: '', imageUrl: '', features: [], status: 'active' });
            setPlanModal(false);
            setMsg('Course Plan created with service limits!');
            onRefresh();
          }}
          className="space-y-3"
        >
          <input required placeholder="Course / Plan Title *" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select value={planForm.tier} onChange={(e) => setPlanForm({ ...planForm, tier: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-2.5 py-2 text-xs">
              <option value="Basic">Basic Course</option>
              <option value="Advanced">Advanced Course</option>
              <option value="Master">Master Pro</option>
            </select>
            <input type="number" placeholder="Fee ₹" value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
            <input type="number" placeholder="Months" value={planForm.durationMonths} onChange={(e) => setPlanForm({ ...planForm, durationMonths: e.target.value })} className="rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          </div>
          <input required placeholder="Services:Limit (e.g. Hair Spa:6, Bridal Makeup:4)" value={planForm.quotasText} onChange={(e) => setPlanForm({ ...planForm, quotasText: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <textarea rows={2} placeholder="Course plan description & certification..." value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3 py-2 text-xs" />
          <CloudinaryImagePicker
            label="Plan Banner Photo (Cloudinary)"
            folder="parlour-plans"
            value={planForm.imageUrl}
            onChange={(url) => setPlanForm({ ...planForm, imageUrl: url })}
          />
          <MultiFeatureInput
            label="Plan Highlights & Included Features"
            values={planForm.features}
            onChange={(next) => setPlanForm({ ...planForm, features: next })}
          />
          <button type="submit" className="w-full rounded-xl bg-[#09090B] border-0 py-2.5 text-xs font-bold text-white cursor-pointer">{planForm.id ? 'Update Course Plan' : 'Save Course Plan'}</button>
        </form>
      </ModernModal>
    </div>
  );
}
