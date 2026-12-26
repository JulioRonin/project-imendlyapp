import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OFICIOS, getOficio } from '@/lib/oficios';
import { OficioView } from './OficioView';

// Las cinco fichas se generan al construir; cualquier otro slug es 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return OFICIOS.map(o => ({ slug: o.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params;
  const oficio = getOficio(slug);
  if (!oficio) return {};
  return {
    title: `${oficio.name} · I mendly`,
    description: oficio.about,
  };
}

export default async function OficioPage(
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!getOficio(slug)) notFound();
  return <OficioView slug={slug} />;
}
