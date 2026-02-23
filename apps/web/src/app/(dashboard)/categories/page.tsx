import { getServerSession } from '@/lib/auth/session.server';
import { categoriesApi } from '@/lib/api/categories';
import { CategoriesClient } from '@/components/categories/CategoriesClient';

export const metadata = { title: 'Categories | Inventory MS' };

export default async function CategoriesPage() {
  const session = await getServerSession();
  const categories = await categoriesApi.getAll(session!.accessToken).catch(() => []);
  return <CategoriesClient initialCategories={categories} user={session!.user} token={session!.accessToken} />;
}
