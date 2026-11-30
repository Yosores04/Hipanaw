import { Suspense } from 'react';
import { Checkout } from '@/features/checkout';
export const metadata = { title: 'Book your trip' };
export default function Page() {
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}
