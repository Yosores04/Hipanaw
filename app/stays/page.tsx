import { Suspense } from 'react';
import { Catalog } from '@/features/catalog';
export const metadata = { title: 'Places to stay' };
export default function Page() {
  return (
    <Suspense>
      <Catalog kind="stay" />
    </Suspense>
  );
}
