import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { OFICIOS, getOficio } from '@/lib/oficios';
import { Solicitud } from './Solicitud';

export const dynamicParams = false;

export function generateStaticParams() {
  return OFICIOS.map(o => ({ slug: o.slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const oficio = getOficio((await params).slug);
  return oficio ? { title: `Solicitar ${oficio.short.toLowerCase()} · I mendly` } : {};
}

export default async function SolicitarPage(
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!getOficio(slug)) notFound();
  // useSearchParams requiere un límite de Suspense para el prerender
  return (
    <Suspense fallback={<div className="min-h-screen bg-m-ground" />}>
      <Solicitud slug={slug} />
    </Suspense>
  );
}
