import { Suspense } from 'react';
import { Catalog } from '@/features/catalog';
export const metadata = { title: 'Search' };
export default function Page() {
  return (
    <Suspense>
      <Catalog />
    </Suspense>
  );
}
