import { Suspense } from 'react';
import { Catalog } from '@/features/catalog';
export const metadata = { title: 'Explore Bukidnon' };
export default function Page() {
  return (
    <Suspense>
      <Catalog kind="destination" />
    </Suspense>
  );
}
