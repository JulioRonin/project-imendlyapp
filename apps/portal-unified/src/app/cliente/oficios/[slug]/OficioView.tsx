"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PLAN, formatMxn } from '@/lib/pricing';
import { OFICIOS, atiendeOficio, getOficio, tarifaBase } from '@/lib/oficios';
import { muestraDeOficio } from '@/lib/proveedoresMuestra';
import { LogoMuestra } from '@/components/client/LogoMuestra';
import { ClientNav } from '@/components/client/ClientNav';
import { MaisonHeader, MaisonFooter, BTN_INK, BTN_LINE, BTN_ICON } from '@/components/client/maison';

/** Un profesional en la ficha: registrado (con enlace a su perfil) o de muestra. */
interface Perfil {
  id: string;
  name: string;
  /** Línea bajo el nombre: reseñas si es real, especialidad si es de muestra. */
  nota: string;
  avatar: string | null;
  muestra: boolean;
  /** Ids de los servicios del catálogo que ofrece. */
  servicios: string[];
}

const norm = (t: string) => t.trim().toLowerCase();

/** Logo cuadrado: marca de muestra, foto del profesional o sus iniciales. */
function Logo({ p, className }: { p: Perfil; className: string }) {
  if (p.muestra) return <LogoMuestra id={p.id} className={`block ${className}`} />;
  return (
    <span className={`relative flex items-center justify-center bg-m-tile overflow-hidden font-bold text-m-ash ${className}`}>
      {p.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.avatar} alt="" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <span aria-hidden>{p.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>
      )}
    </span>
  );
}

const PASOS = [
  'Elige a tu profesional y cuéntale qué necesitas.',
  'Agenda el servicio o una visita. Apruebas el precio final antes de pagar.',
  'Pagas dentro de la app. El pago se libera cuando confirmas que quedó bien.',
];

const TOTAL_LABEL = String(OFICIOS.length).padStart(2, '0');

/** Ficha de un oficio: foto, profesionales con su logo, servicios con tarifa y cómo funciona. */
export function OficioView({ slug }: { slug: string }) {
  const oficio = getOficio(slug)!;
  const idx = OFICIOS.indexOf(oficio);
  const prev = OFICIOS[(idx - 1 + OFICIOS.length) % OFICIOS.length];
  const next = OFICIOS[(idx + 1) % OFICIOS.length];

  // null = cargando
  const [reales, setReales] = useState<Perfil[] | null>(null);
  const [elegido, setElegido] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase
        .from('providers')
        .select('id, category, categories, rating, reviews_count, is_verified, account_status, users!inner ( full_name, avatar_url ), provider_services ( name )')
        .eq('is_verified', true)
        .eq('account_status', 'active');
      if (!alive) return;
      if (error) {
        console.error('No se pudieron cargar los profesionales:', error.message);
        setReales([]);
        return;
      }
      const list = (data ?? [])
        .filter(p => atiendeOficio(oficio, p))
        .map(p => {
          const u = Array.isArray(p.users) ? p.users[0] : p.users;
          const suyos = (p.provider_services ?? []).map(x => norm(String(x.name)));
          const reviews = Number(p.reviews_count) || 0;
          const rating = Number(p.rating) || 0;
          return {
            id: p.id as string,
            name: u?.full_name || 'Profesional I mendly',
            nota: reviews > 0 ? `${rating.toFixed(1)} · ${reviews} ${reviews === 1 ? 'reseña' : 'reseñas'}` : 'Nuevo en I mendly',
            avatar: u?.avatar_url || null,
            muestra: false,
            servicios: oficio.services.filter(x => suyos.includes(norm(x.name))).map(x => x.id),
            rating,
            reviews,
          };
        })
        .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
      setReales(list);
    };
    load();
    return () => { alive = false; };
  }, [oficio]);

  // Mientras el oficio no tenga profesionales registrados se muestran los de muestra
  const vistaPrevia = reales !== null && reales.length === 0;
  const perfiles: Perfil[] | null = vistaPrevia
    ? muestraDeOficio(slug).map(m => ({ id: m.id, name: m.name, nota: m.lema, avatar: null, muestra: true, servicios: m.servicios }))
    : reales;
  const sel = perfiles?.find(p => p.id === elegido) ?? null;
  const servicios = sel && sel.servicios.length ? oficio.services.filter(x => sel.servicios.includes(x.id)) : oficio.services;
  const base = tarifaBase(oficio);

  const proyectoHref = `/cliente/proyectos/nuevo?categoria=${encodeURIComponent(oficio.projectCategory)}`;

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-24 overflow-x-clip">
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
            <p className="flex flex-col gap-1">
              <span className="flex items-baseline gap-2.5">
                <span className="text-[24px] font-extrabold tracking-[-0.02em]">desde {formatMxn(base.desde)}</span>
                <span className="m-label text-m-ash">Precio de referencia</span>
              </span>
              <span className="text-[13.5px] font-medium text-m-ash">{base.name}, {base.unidad}</span>
            </p>
            <a href="#profesionales" className={`${BTN_INK} h-[54px] lg:self-start lg:px-14`}>
              Solicitar
            </a>
          </section>

          {/* Profesionales del oficio, con su logo */}
          <section id="profesionales" className="px-5 lg:px-14 pb-11 scroll-mt-4">
            <div className="flex items-baseline justify-between gap-3 pb-3.5">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Profesionales</h2>
              <span className="m-label text-m-ash">{vistaPrevia ? 'Vista previa' : 'Admitidos por I mendly'}</span>
            </div>

            {perfiles === null ? (
              <div className="grid grid-cols-3 gap-3 lg:gap-4" aria-busy="true" aria-label="Cargando profesionales">
                {[0, 1, 2].map(n => (
                  <span key={n} className="flex flex-col gap-2.5">
                    <span className="aspect-square bg-m-tile animate-pulse" />
                    <span className="h-4 w-3/4 bg-m-tile animate-pulse" />
                  </span>
                ))}
              </div>
            ) : perfiles.length === 0 ? (
              <div className="border-y border-m-ink py-7 flex flex-col gap-2">
                <p className="text-[18px] font-bold">Estamos admitiendo a los primeros.</p>
                <p className="text-[14.5px] leading-normal font-medium text-m-ash max-w-[440px]">
                  Todavía no hay profesionales de {oficio.short.toLowerCase()} disponibles. Publica tu proyecto y lo verán en cuanto entren.
                </p>
              </div>
            ) : (
              <>
                {vistaPrevia && (
                  <p className="pb-4 text-[13.5px] leading-normal font-medium text-m-ash max-w-[520px]">
                    Ejemplo de cómo se verán los profesionales de {oficio.short.toLowerCase()}. Todavía no se pueden contratar; publica tu proyecto y lo verán en cuanto entren.
                  </p>
                )}
                <ul className="grid grid-cols-3 gap-x-3 gap-y-5 lg:gap-x-4">
                  {perfiles.map(p => {
                    const on = p.id === elegido;
                    const cuerpo = (
                      <>
                        <Logo p={p} className={`w-full aspect-square text-[24px] ${on ? 'outline-2 outline-offset-[3px] outline-m-ink' : 'group-hover:opacity-90'}`} />
                        <span className="flex flex-col gap-1">
                          <span className="text-[15px] leading-tight font-bold">{p.name}</span>
                          <span className="text-[12.5px] leading-tight font-medium text-m-ash">{p.nota}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={p.id}>
                        {p.muestra ? (
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => setElegido(on ? null : p.id)}
                            className="group w-full flex flex-col gap-3 text-left cursor-pointer"
                          >
                            {cuerpo}
                          </button>
                        ) : (
                          <Link href={`/cliente/providers/${p.id}`} className="group flex flex-col gap-3">{cuerpo}</Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>

          {/* Servicios con su tarifa y quién los ofrece */}
          <section className="px-5 lg:px-14 pb-10">
            <div className="flex items-baseline justify-between gap-3 pb-3.5">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Servicios y tarifas</h2>
              {sel ? (
                <button type="button" onClick={() => setElegido(null)} className="m-label py-2 underline underline-offset-4 cursor-pointer">
                  Ver todos
                </button>
              ) : (
                <span className="m-label text-m-ash">{oficio.services.length} servicios</span>
              )}
            </div>
            {sel && (
              <p aria-live="polite" className="pb-3.5 text-[13.5px] font-medium text-m-ash">
                Lo que ofrece <span className="font-bold text-m-ink">{sel.name}</span>
              </p>
            )}
            <ul className="border-y border-m-ink">
              {servicios.map((s, n) => {
                const quienes = (perfiles ?? []).filter(p => p.servicios.includes(s.id));
                return (
                  <li key={s.id} className={`flex flex-col gap-3 py-5 ${n ? 'border-t border-m-rule' : ''}`}>
                    <div className="flex items-start justify-between gap-5">
                      <span className="text-[17px] leading-tight font-bold">{s.name}</span>
                      {s.desde !== undefined ? (
                        <span className="shrink-0 flex flex-col gap-1 text-right">
                          <span className="text-[17px] leading-tight font-bold tabular-nums">desde {formatMxn(s.desde)}</span>
                          <span className="text-[12.5px] leading-tight font-medium text-m-ash">{s.unidad}</span>
                        </span>
                      ) : (
                        <span className="m-label shrink-0 pt-1 text-right text-m-ash">Se cotiza<br />en visita</span>
                      )}
                    </div>
                    <p className="text-[14px] leading-normal font-medium text-m-ash max-w-[440px]">
                      {s.desc}
                    </p>
                    {quienes.length > 0 && (
                      <ul aria-label={`Ofrecen ${s.name.toLowerCase()}`} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        {quienes.map(p => (
                          <li key={p.id} className="flex items-center gap-2 text-[12.5px] font-semibold">
                            <Logo p={p} className="w-7 h-7 shrink-0 text-[10px]" />
                            {p.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
            <p className="pt-3.5 text-[12.5px] leading-normal font-medium text-m-ash max-w-[460px]">
              Tarifas de referencia. Cada profesional confirma la suya y tú la apruebas antes de pagar.
            </p>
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

          {/* Cierre */}
          <section className="px-4 lg:px-14 pt-9 pb-9 flex flex-col gap-2.5">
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
