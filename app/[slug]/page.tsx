import { notFound } from 'next/navigation';
import { Information } from '@/features/information';
const pages: Record<string, string> = {
  about: 'Our story',
  safety: 'Trust & safety',
  help: 'Help center',
  contact: 'Contact',
  cancellation: 'Cancellation policy',
  terms: 'Prototype terms',
  privacy: 'Privacy',
};
export function generateStaticParams() {
  return Object.keys(pages).map((slug) => ({ slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return { title: pages[(await params).slug] || 'Not found' };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!pages[slug]) notFound();
  return <Information slug={slug} />;
}
