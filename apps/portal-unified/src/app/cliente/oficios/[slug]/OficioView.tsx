"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PLAN, formatMxn } from '@/lib/pricing';
import { OFICIOS, atiendeOficio, getOficio } from '@/lib/oficios';
import { ClientNav } from '@/components/client/ClientNav';
import { MaisonHeader, MaisonFooter, BTN_INK, BTN_LINE, BTN_ICON } from '@/components/client/maison';

interface Pro {
  id: string;
  name: string;
  avatar: string | null;
  rating: number;
  reviews: number;
  from: number;
}

const PASOS = [
  'Elige a tu profesional y cuéntale qué necesitas.',
  'Agenda el servicio o una visita. Apruebas el precio final antes de pagar.',
  'Pagas dentro de la app. El pago se libera cuando confirmas que quedó bien.',
];

const TOTAL_LABEL = String(OFICIOS.length).padStart(2, '0');

/** Ficha de un oficio: foto, servicios, cómo funciona y los profesionales admitidos. */
export function OficioView({ slug }: { slug: string }) {
  const oficio = getOficio(slug)!;
  const idx = OFICIOS.indexOf(oficio);
  const prev = OFICIOS[(idx - 1 + OFICIOS.length) % OFICIOS.length];
  const next = OFICIOS[(idx + 1) % OFICIOS.length];

  // null = cargando
  const [pros, setPros] = useState<Pro[] | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('providers')
        .select('id, category, categories, rating, reviews_count, is_verified, account_status, base_price, users!inner ( full_name, avatar_url ), provider_services ( price )')
        .eq('is_verified', true)
        .eq('account_status', 'active');
      if (!alive) return;
      if (error) {
        console.error('No se pudieron cargar los profesionales:', error.message);
        setPros([]);
        return;
      }
      const list = (data ?? [])
        .filter(p => atiendeOficio(oficio, p))
        .map(p => {
          const u = Array.isArray(p.users) ? p.users[0] : p.users;
          const prices = (p.provider_services ?? []).map(s => Number(s.price)).filter(n => n > 0);
          return {
            id: p.id as string,
            name: u?.full_name || 'Profesional I mendly',
            avatar: u?.avatar_url || null,
            rating: Number(p.rating) || 0,
            reviews: Number(p.reviews_count) || 0,
            from: prices.length ? Math.min(...prices) : Number(p.base_price) || 0,
          };
        })
        .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      setPros(list);
    };
    load();
    return () => { alive = false; };
  }, [oficio]);

  const proyectoHref = `/cliente/proyectos/nuevo?categoria=${encodeURIComponent(oficio.projectCategory)}`;

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-24 overflow-x-hidden">
      <MaisonHeader />

      <div className="mx-auto max-w-[1440px] lg:grid lg:grid-cols-2 lg:items-start">
        {/* Migas y paginación entre oficios */}
        <div className="lg:col-start-2 lg:row-start-1 flex items-center justify-between gap-3 px-5 lg:px-14 py-3.5 lg:pt-8">
          <p className="m-label text-m-ash">
            <Link href="/cliente#oficios" className="hover:text-m-ink">Oficios</Link> / {oficio.short}
          </p>
          <span className="flex items-center gap-3">
            <span className="flex items-baseline gap-1">
              <span className="text-[26px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{oficio.num}</span>
              <span className="m-label text-m-ash">/ {TOTAL_LABEL}</span>
            </span>
            <Link href={`/cliente/oficios/${prev.slug}`} aria-label={`Oficio anterior: ${prev.name}`} className={BTN_ICON}>
              <ChevronLeft size={16} strokeWidth={1.8} />
            </Link>
            <Link href={`/cliente/oficios/${next.slug}`} aria-label={`Oficio siguiente: ${next.name}`} className={BTN_ICON}>
              <ChevronRight size={16} strokeWidth={1.8} />
            </Link>
          </span>
        </div>

        {/* Foto del oficio con sus etiquetas */}
        <div className="lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-0 relative aspect-square lg:aspect-auto lg:h-screen bg-m-tile overflow-hidden">
          <Image
            src={oficio.image}
            alt={oficio.alt}
            fill
            preload
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="m-fade object-cover"
          />
          {oficio.labels.map(l => (
            <span
              key={l.text}
              className={`absolute -translate-y-1/2 flex items-center gap-2 ${l.side === 'left' ? 'flex-row-reverse' : ''}`}
              style={{
                top: `${l.y}%`,
                ...(l.side === 'right'
                  ? { left: `calc(${l.x}% - 9px)` }
                  : { right: `calc(${100 - l.x}% - 9px)` }),
              }}
            >
              <span className="m-round w-[18px] h-[18px] shrink-0 rounded-full border-[1.5px] border-white bg-white/35 m-chip-shadow" />
              <span className="m-label bg-white px-[9px] py-[5px] whitespace-nowrap m-chip-shadow">{l.text}</span>
            </span>
          ))}
        </div>

        <div className="lg:col-start-2 lg:row-start-2 min-w-0">
          {/* Presentación */}
          <section className="m-fade px-5 lg:px-14 pt-[30px] lg:pt-6 pb-[34px] flex flex-col gap-[18px]">
            <h1 className="text-[42px] lg:text-[58px] leading-[1.02] lg:leading-none font-bold tracking-[-0.03em]">
              {oficio.title[0]}<br />{oficio.title[1]}
            </h1>
            <div className="flex gap-8">
              <span className="flex flex-col gap-[5px]">
                <span className="m-label text-m-ash">Profesionales</span>
                <span className="text-[15px] font-bold">Admitidos uno por uno</span>
              </span>
              <span className="flex flex-col gap-[5px]">
                <span className="m-label text-m-ash">Precio</span>
                <span className="text-[15px] font-bold">{oficio.pricing}</span>
              </span>
            </div>
            <p className="text-[14.5px] leading-[1.55] font-medium text-m-ash max-w-[520px]">{oficio.about}</p>
            <p className="flex items-baseline gap-2.5">
              <span className="text-[24px] font-extrabold tracking-[-0.02em]">{oficio.price}</span>
              <span className="m-label text-m-ash">Precio de referencia</span>
            </p>
            <a href="#profesionales" className={`${BTN_INK} h-[54px] lg:self-start lg:px-14`}>
              Solicitar
            </a>
          </section>

          {/* Servicios del oficio */}
          <section className="px-5 lg:px-14 pb-10">
            <div className="flex items-baseline justify-between pb-3.5">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Servicios</h2>
              <span className="m-label text-m-ash">Cómo se cotiza</span>
            </div>
            <ul className="border-y border-m-ink">
              {oficio.services.map((s, n) => (
                <li key={s.name} className={`flex items-center justify-between gap-3.5 py-[18px] ${n ? 'border-t border-m-rule' : ''}`}>
                  <span className="text-[17px] font-bold">{s.name}</span>
                  <span className="m-label text-m-ash text-right">{s.modo === 'fijo' ? 'Precio fijo' : 'Tras visita'}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Cómo funciona */}
          <section className="mx-4 lg:mx-14 bg-m-paper px-[22px] py-[26px] lg:p-8 flex flex-col gap-[18px]">
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">Cómo funciona</h2>
            <ol className="flex flex-col gap-[18px]">
              {PASOS.map((t, n) => (
                <li key={n} className="flex gap-4">
                  <span className="w-[30px] shrink-0 text-[26px] leading-none font-extrabold tabular-nums">{String(n + 1).padStart(2, '0')}</span>
                  <p className="text-[14.5px] leading-normal font-medium text-m-ash">{t}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Profesionales admitidos en este oficio */}
          <section id="profesionales" className="px-5 lg:px-14 pt-10 pb-[30px] scroll-mt-4">
            <div className="flex items-baseline justify-between pb-3.5">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Profesionales</h2>
              <span className="m-label text-m-ash">Admitidos por I mendly</span>
            </div>

            {pros === null ? (
              <div className="border-y border-m-ink" aria-busy="true" aria-label="Cargando profesionales">
                {[0, 1].map(n => (
                  <div key={n} className={`flex items-center gap-4 py-4 ${n ? 'border-t border-m-rule' : ''}`}>
                    <span className="w-[76px] h-[94px] shrink-0 bg-m-tile animate-pulse" />
                    <span className="flex-1 flex flex-col gap-2.5">
                      <span className="h-4 w-2/3 bg-m-tile animate-pulse" />
                      <span className="h-3 w-1/3 bg-m-tile animate-pulse" />
                    </span>
                  </div>
                ))}
              </div>
            ) : pros.length > 0 ? (
              <ul className="border-y border-m-ink">
                {pros.map((p, n) => {
                  const initials = p.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
                  return (
                    <li key={p.id} className={n ? 'border-t border-m-rule' : ''}>
                      <Link href={`/cliente/providers/${p.id}`} className="group flex items-center gap-4 py-4">
                        <span className="relative w-[76px] h-[94px] shrink-0 bg-m-tile overflow-hidden flex items-center justify-center text-[20px] font-bold text-m-ash">
                          {p.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.avatar} alt="" className="absolute inset-0 w-full h-full object-cover" />
                          ) : initials}
                        </span>
                        <span className="flex-1 min-w-0 flex flex-col gap-1.5">
                          <span className="text-[18px] font-bold truncate group-hover:text-m-ash">{p.name}</span>
                          <span className="m-label text-m-ash">
                            {p.reviews > 0 ? `${p.rating.toFixed(1)} · ${p.reviews} ${p.reviews === 1 ? 'reseña' : 'reseñas'}` : 'Nuevo en I mendly'}
                          </span>
                          {p.from > 0 && <span className="text-[14px] font-semibold tabular-nums">desde {formatMxn(p.from)}</span>}
                        </span>
                        <span className={`${BTN_ICON} group-hover:border-m-ink`} aria-hidden>
                          <ChevronRight size={16} strokeWidth={1.8} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="border-y border-m-ink py-7 flex flex-col gap-2">
                <p className="text-[18px] font-bold">Estamos admitiendo a los primeros.</p>
                <p className="text-[14.5px] leading-normal font-medium text-m-ash max-w-[440px]">
                  Todavía no hay profesionales de {oficio.short.toLowerCase()} disponibles. Publica tu proyecto y lo verán en cuanto entren.
                </p>
              </div>
            )}
          </section>

          {/* Cierre */}
          <section className="px-4 lg:px-14 pb-9 flex flex-col gap-2.5">
            <Link href={proyectoHref} className={`${BTN_LINE} h-14 lg:self-start lg:px-10`}>
              Publicar un proyecto
            </Link>
            <p className="px-1 pt-2 text-[12.5px] leading-normal font-medium text-m-ash max-w-[460px]">
              Tu pago queda resguardado hasta que confirmas. Garantía I mendly de hasta {formatMxn(PLAN.guaranteeCap)}.
            </p>
          </section>
        </div>
      </div>

      <MaisonFooter />
      <ClientNav hideOnDesktop />
    </main>
  );
}
