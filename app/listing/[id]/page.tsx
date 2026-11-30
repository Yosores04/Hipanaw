import { notFound } from 'next/navigation';
import { catalog, getListing } from '@/data/catalog';
import { Detail } from '@/features/detail';
export function generateStaticParams() {
  return catalog.map((x) => ({ id: x.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const l = getListing((await params).id);
  return { title: l?.name || 'Place not found', description: l?.description };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const listing = getListing((await params).id);
  if (!listing) notFound();
  return <Detail listing={listing} />;
}
