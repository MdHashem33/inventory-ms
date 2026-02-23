import { getServerSession } from '@/lib/auth/session.server';
import { itemsApi } from '@/lib/api/items';
import { categoriesApi } from '@/lib/api/categories';
import { suppliersApi } from '@/lib/api/suppliers';
import { ItemForm } from '@/components/items/ItemForm';
import { redirect } from 'next/navigation';

export const metadata = { title: 'Edit Item | Inventory MS' };

export default async function EditItemPage({ params }: { params: { id: string } }) {
  const session = await getServerSession();
  if (session?.user.role === 'STAFF') redirect('/items');
  const [item, categories, suppliers] = await Promise.all([
    itemsApi.getOne(params.id, session!.accessToken),
    categoriesApi.getAll(session!.accessToken).catch(() => []),
    suppliersApi.getAll(session!.accessToken).catch(() => []),
  ]);
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Item</h1>
      <ItemForm item={item} categories={categories} suppliers={suppliers} token={session!.accessToken} />
    </div>
  );
}
