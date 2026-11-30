import { Suspense } from 'react';
import { Catalog } from '@/features/catalog';
export const metadata = { title: 'Experiences' };
export default function Page() {
  return (
    <Suspense>
      <Catalog kind="experience" />
    </Suspense>
  );
}
