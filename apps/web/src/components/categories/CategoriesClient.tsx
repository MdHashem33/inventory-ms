'use client';

import { useState } from 'react';
import { Category, User } from '@/types';
import { categoriesApi } from '@/lib/api/categories';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Tag } from 'lucide-react';
import { Loader2 } from 'lucide-react';

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export function CategoriesClient({ initialCategories, user, token }: { initialCategories: Category[]; user: User; token: string; }) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: '', description: '', color: '#6366f1' });
  const [loading, setLoading] = useState(false);

  const canEdit = user.role === 'ADMIN' || user.role === 'MANAGER';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editing) {
        const updated = await categoriesApi.update(editing.id, form, token);
        setCategories(prev => prev.map(c => c.id === editing.id ? { ...c, ...updated } : c));
        toast.success('Category updated');
      } else {
        const created = await categoriesApi.create(form, token);
        setCategories(prev => [...prev, created]);
        toast.success('Category created');
      }
      setShowForm(false); setEditing(null); setForm({ name: '', description: '', color: '#6366f1' });
    } catch (e: any) { toast.error(e.message); }
    setLoading(false);
  };

  const handleEdit = (cat: Category) => {
    setEditing(cat); setForm({ name: cat.name, description: cat.description || '', color: cat.color });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      await categoriesApi.delete(id, token);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Category deleted');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Categories</h1><p className="text-sm text-muted-foreground">{categories.length} categories</p></div>
        {canEdit && <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: '', description: '', color: '#6366f1' }); }}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90">
          <Plus className="h-4 w-4" /> Add Category
        </button>}
      </div>

      {showForm && canEdit && (
        <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-4 space-y-3">
          <h3 className="font-semibold">{editing ? 'Edit Category' : 'New Category'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium block mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Category name" />
            </div>
            <div>
              <label className="text-sm font-medium block mb-1">Description</label>
              <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Optional" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium block mb-1">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(p => ({ ...p, color: c }))}
                  className={`w-7 h-7 rounded-full transition-transform ${form.color === c ? 'scale-125 ring-2 ring-offset-1 ring-primary' : ''}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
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
        {categories.map(cat => (
          <div key={cat.id} className="bg-white border rounded-xl p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: cat.color + '20' }}>
                  <Tag className="h-5 w-5" style={{ color: cat.color }} />
                </div>
                <div>
                  <p className="font-semibold">{cat.name}</p>
                  <p className="text-xs text-muted-foreground">{(cat as any)._count?.items ?? 0} items</p>
                </div>
              </div>
              {canEdit && (
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(cat)} className="p-1.5 rounded hover:bg-slate-100 text-muted-foreground"><Edit className="h-3.5 w-3.5" /></button>
                  {user.role === 'ADMIN' && <button onClick={() => handleDelete(cat.id)} className="p-1.5 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>}
                </div>
              )}
            </div>
            {cat.description && <p className="text-sm text-muted-foreground mt-2">{cat.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
