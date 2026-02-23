'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { InventoryItem, Category, Supplier } from '@/types';
import { itemsApi } from '@/lib/api/items';
import { aiApi } from '@/lib/api/ai';
import { getAccessToken } from '@/lib/auth/session';
import { toast } from 'sonner';
import { Loader2, Sparkles } from 'lucide-react';

const schema = z.object({
  name: z.string().min(1, 'Required'),
  description: z.string().optional(),
  sku: z.string().optional(),
  quantity: z.coerce.number().min(0),
  minQuantity: z.coerce.number().min(0),
  unit: z.string().default('units'),
  price: z.coerce.number().optional(),
  cost: z.coerce.number().optional(),
  status: z.enum(['IN_STOCK', 'LOW_STOCK', 'ORDERED', 'DISCONTINUED']).optional(),
  location: z.string().optional(),
  categoryId: z.string().optional(),
  supplierId: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export function ItemForm({ item, categories, suppliers, token }: { item?: InventoryItem; categories: Category[]; suppliers: Supplier[]; token: string; }) {
  const router = useRouter();
  const [aiLoading, setAiLoading] = useState(false);
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: item ? { ...item, price: item.price ?? undefined, cost: item.cost ?? undefined, categoryId: item.categoryId ?? undefined, supplierId: item.supplierId ?? undefined } : { quantity: 0, minQuantity: 5, unit: 'units' },
  });

  const nameValue = watch('name');
  const descValue = watch('description');

  const suggestCategory = async () => {
    if (!nameValue) { toast.error('Enter item name first'); return; }
    setAiLoading(true);
    try {
      const result = await aiApi.categorize({ name: nameValue, description: descValue }, token);
      if (result.categoryId) {
        setValue('categoryId', result.categoryId);
        toast.success(`AI suggested: ${result.suggestedCategory}`);
      } else {
        toast.info(`AI suggestion: ${result.suggestedCategory || 'No match found'}`);
      }
    } catch { toast.error('AI suggestion failed'); }
    setAiLoading(false);
  };

  const onSubmit = async (data: FormData) => {
    try {
      const clean = Object.fromEntries(Object.entries(data).filter(([_, v]) => v !== '' && v !== undefined));
      if (item) {
        await itemsApi.update(item.id, clean, token);
        toast.success('Item updated');
      } else {
        await itemsApi.create(clean, token);
        toast.success('Item created');
      }
      router.push('/items');
      router.refresh();
    } catch (e: any) { toast.error(e.message); }
  };

  const inputCls = 'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary';
  const labelCls = 'text-sm font-medium block mb-1';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-white border rounded-xl p-6 space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={labelCls}>Name *</label>
          <input {...register('name')} className={inputCls} placeholder="Item name" />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>
        <div className="md:col-span-2">
          <label className={labelCls}>Description</label>
          <textarea {...register('description')} className={inputCls} rows={2} placeholder="Optional description" />
        </div>
        <div>
          <label className={labelCls}>SKU</label>
          <input {...register('sku')} className={inputCls} placeholder="e.g. LAP-001" />
        </div>
        <div>
          <label className={labelCls}>Location</label>
          <input {...register('location')} className={inputCls} placeholder="e.g. Shelf A1" />
        </div>
        <div>
          <label className={labelCls}>Quantity *</label>
          <input {...register('quantity')} type="number" min="0" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Min Quantity (Alert Threshold)</label>
          <input {...register('minQuantity')} type="number" min="0" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Unit</label>
          <input {...register('unit')} className={inputCls} placeholder="units, boxes, kg..." />
        </div>
        <div>
          <label className={labelCls}>Status</label>
          <select {...register('status')} className={inputCls}>
            <option value="IN_STOCK">In Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="ORDERED">Ordered</option>
            <option value="DISCONTINUED">Discontinued</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Selling Price ($)</label>
          <input {...register('price')} type="number" step="0.01" className={inputCls} placeholder="0.00" />
        </div>
        <div>
          <label className={labelCls}>Cost ($)</label>
          <input {...register('cost')} type="number" step="0.01" className={inputCls} placeholder="0.00" />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className={labelCls + ' mb-0'}>Category</label>
            <button type="button" onClick={suggestCategory} disabled={aiLoading} className="flex items-center gap-1 text-xs text-primary hover:underline">
              {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />} AI Suggest
            </button>
          </div>
          <select {...register('categoryId')} className={inputCls}>
            <option value="">— Select Category —</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Supplier</label>
          <select {...register('supplierId')} className={inputCls}>
            <option value="">— Select Supplier —</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={isSubmitting} className="bg-primary text-white px-5 py-2 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {item ? 'Save Changes' : 'Create Item'}
        </button>
        <button type="button" onClick={() => router.back()} className="px-5 py-2 rounded-lg border font-medium hover:bg-slate-50">
          Cancel
        </button>
      </div>
    </form>
  );
}
