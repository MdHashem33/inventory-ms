'use client';

import { useState } from 'react';
import { Supplier, User } from '@/types';
import { suppliersApi } from '@/lib/api/suppliers';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Truck, Mail, Phone, Globe } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const empty = { name: '', email: '', phone: '', address: '', website: '', notes: '' };

export function SuppliersClient({ initialSuppliers, user, token }: { initialSuppliers: Supplier[]; user: User; token: string; }) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const canEdit = user.role === 'ADMIN' || user.role === 'MANAGER';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = Object.fromEntries(Object.entries(form).filter(([_, v]) => v !== ''));
      if (editing) {
        const updated = await suppliersApi.update(editing.id, data, token);
        setSuppliers(prev => prev.map(s => s.id === editing.id ? { ...s, ...updated } : s));
        toast.success('Supplier updated');
      } else {
        const created = await suppliersApi.create(data, token);
        setSuppliers(prev => [...prev, created]);
        toast.success('Supplier created');
      }
      setShowForm(false); setEditing(null); setForm(empty);
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this supplier?')) return;
    try {
      await suppliersApi.delete(id, token);
      setSuppliers(prev => prev.filter(s => s.id !== id));
      toast.success('Supplier deleted');
    } catch (e: any) { toast.error(e.message); }
  };

  const inp = 'w-full border rounded-lg px-3 py-2 text-sm';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Suppliers</h1><p className="text-sm text-muted-foreground">{suppliers.length} suppliers</p></div>
        {canEdit && <button onClick={() => { setShowForm(true); setEditing(null); setForm(empty); }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add Supplier
        </button>}
      </div>

      {showForm && canEdit && (
        <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-4 space-y-3">
          <h3 className="font-semibold">{editing ? 'Edit Supplier' : 'New Supplier'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[['name', 'Name *', true], ['email', 'Email', false], ['phone', 'Phone', false], ['address', 'Address', false], ['website', 'Website', false], ['notes', 'Notes', false]].map(([k, l, r]) => (
              <div key={k as string} className={k === 'notes' || k === 'address' ? 'md:col-span-2' : ''}>
                <label className="text-sm font-medium block mb-1">{l as string}</label>
                <input value={(form as any)[k as string]} onChange={e => setForm(p => ({ ...p, [k as string]: e.target.value }))} required={r as boolean} className={inp} placeholder={l as string} />
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2">
              {loading && <Loader2 className="h-3 w-3 animate-spin" />}{editing ? 'Save' : 'Create'}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map(s => (
          <div key={s.id} className="bg-white border rounded-xl p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-orange-50 flex items-center justify-center">
                  <Truck className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{(s as any)._count?.items ?? 0} items</p>
                </div>
              </div>
              {canEdit && (
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(s); setForm({ name: s.name, email: s.email || '', phone: s.phone || '', address: s.address || '', website: s.website || '', notes: s.notes || '' }); setShowForm(true); }}
                    className="p-1.5 rounded hover:bg-slate-100 text-muted-foreground"><Edit className="h-3.5 w-3.5" /></button>
                  {user.role === 'ADMIN' && <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>}
                </div>
              )}
            </div>
            <div className="space-y-1 text-xs text-muted-foreground">
              {s.email && <p className="flex items-center gap-1"><Mail className="h-3 w-3" />{s.email}</p>}
              {s.phone && <p className="flex items-center gap-1"><Phone className="h-3 w-3" />{s.phone}</p>}
              {s.website && <p className="flex items-center gap-1"><Globe className="h-3 w-3" />{s.website}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
