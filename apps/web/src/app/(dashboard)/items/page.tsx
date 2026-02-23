import { getServerSession } from '@/lib/auth/session.server';
import { itemsApi } from '@/lib/api/items';
import { categoriesApi } from '@/lib/api/categories';
import { ItemsClient } from '@/components/items/ItemsClient';

export const metadata = { title: 'Inventory | Inventory MS' };

export default async function ItemsPage() {
  const session = await getServerSession();
  const [items, categories] = await Promise.all([
    itemsApi.getAll(session!.accessToken).catch(() => []),
    categoriesApi.getAll(session!.accessToken).catch(() => []),
  ]);
  return <ItemsClient initialItems={items} categories={categories} user={session!.user} token={session!.accessToken} />;
}
