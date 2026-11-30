import { Suspense } from 'react';
import { Catalog } from '@/features/catalog';
export const metadata = { title: 'Vehicle rentals' };
export default function Page() {
  return (
    <Suspense>
      <Catalog kind="vehicle" />
    </Suspense>
  );
}
