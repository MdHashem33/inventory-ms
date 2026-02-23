import { getServerSession } from '@/lib/auth/session.server';
import { categoriesApi } from '@/lib/api/categories';
import { suppliersApi } from '@/lib/api/suppliers';
import { ItemForm } from '@/components/items/ItemForm';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Add Item | Inventory MS' };

export default async function NewItemPage() {
  const session = await getServerSession();
  if (session?.user.role === 'STAFF') redirect('/items');
  const [categories, suppliers] = await Promise.all([
    categoriesApi.getAll(session!.accessToken).catch(() => []),
    suppliersApi.getAll(session!.accessToken).catch(() => []),
  ]);
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Add New Item</h1>
      <ItemForm categories={categories} suppliers={suppliers} token={session!.accessToken} />
    </div>
  );
}
