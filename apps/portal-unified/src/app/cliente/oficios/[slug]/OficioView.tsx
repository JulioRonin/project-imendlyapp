"use client";

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { PLAN, formatMxn } from '@/lib/pricing';
import { OFICIOS, getOficio, tarifaBase } from '@/lib/oficios';
import { ofrece, serviciosDelOficio, usePerfiles } from '@/hooks/usePerfiles';
import { LogoPerfil } from '@/components/client/LogoPerfil';
import { ClientNav } from '@/components/client/ClientNav';
import { MaisonHeader, MaisonFooter, BTN_INK, BTN_LINE, BTN_ICON } from '@/components/client/maison';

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

  const { perfiles, vistaPrevia } = usePerfiles(oficio);
  const [elegido, setElegido] = useState<string | null>(null);
  const [marcados, setMarcados] = useState<string[]>([]);

  const delOficio = serviciosDelOficio(oficio, perfiles);
  const sel = perfiles?.find(p => p.id === elegido) ?? null;
  // Con un profesional elegido se listan sus servicios y sus precios
  const servicios = sel ? sel.servicios : delOficio;

  const elegir = (id: string | null) => {
    setElegido(id);
    const p = perfiles?.find(x => x.id === id);
    const lista = p ? p.servicios : delOficio;
    setMarcados(prev => prev.filter(m => lista.some(x => x.id === m)));
  };
  const marcar = (id: string) => setMarcados(prev => (prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]));

  // La solicitud arranca con lo que ya se eligió aquí
  const q = new URLSearchParams();
  if (elegido) q.set('pro', elegido);
  marcados.forEach(m => q.append('s', m));
  const solicitarHref = `/cliente/oficios/${slug}/solicitar${q.size ? `?${q}` : ''}`;
  // Si ya nadie publica precio en ningún servicio, se muestra la referencia del oficio
  const base = tarifaBase({ ...oficio, services: delOficio.some(x => x.desde !== undefined) ? delOficio : oficio.services });

  const proyectoHref = `/cliente/proyectos/nuevo?categoria=${encodeURIComponent(oficio.projectCategory)}`;

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-40 overflow-x-clip">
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
            <Link href={solicitarHref} className={`${BTN_INK} h-[54px] lg:self-start lg:px-14`}>
              Solicitar
            </Link>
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
                    Ejemplo de cómo se verán los profesionales de {oficio.short.toLowerCase()}. Toca uno para ver lo que ofrece.
                  </p>
                )}
                <ul className="grid grid-cols-3 gap-x-3 gap-y-5 lg:gap-x-4">
                  {perfiles.map(p => {
                    const on = p.id === elegido;
                    const cuerpo = (
                      <>
                        <LogoPerfil p={p} className={`w-full aspect-square text-[24px] ${on ? 'outline-2 outline-offset-[3px] outline-m-ink' : 'group-hover:opacity-90'}`} />
                        <span className="flex flex-col gap-1">
                          <span className="text-[15px] leading-tight font-bold">{p.name}</span>
                          <span className="text-[12.5px] leading-tight font-medium text-m-ash">{p.nota}</span>
                        </span>
                      </>
                    );
                    return (
                      <li key={p.id}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => elegir(on ? null : p.id)}
                          className="group w-full flex flex-col gap-3 text-left cursor-pointer"
                        >
                          {cuerpo}
                        </button>
                        {!p.muestra && (
                          <Link href={`/cliente/providers/${p.id}`} className="inline-block py-1.5 text-[12.5px] font-semibold underline underline-offset-4">
                            Ver perfil
                          </Link>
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
                <button type="button" onClick={() => elegir(null)} className="m-label py-2 underline underline-offset-4 cursor-pointer">
                  Ver todos
                </button>
              ) : (
                <span className="m-label text-m-ash">Elige uno o más</span>
              )}
            </div>
            {sel && (
              <p aria-live="polite" className="pb-3.5 text-[13.5px] font-medium text-m-ash">
                Lo que ofrece <span className="font-bold text-m-ink">{sel.name}</span>
              </p>
            )}
            <ul className="border-y border-m-ink">
              {servicios.map((s, n) => {
                const quienes = sel ? [] : (perfiles ?? []).filter(p => ofrece(p, s));
                const on = marcados.includes(s.id);
                return (
                  <li key={s.id} className={n ? 'border-t border-m-rule' : ''}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => marcar(s.id)}
                      className="group w-full flex flex-col gap-3 py-5 text-left cursor-pointer"
                    >
                      <span className="w-full flex items-start gap-3.5">
                        <span aria-hidden className={`mt-px w-[22px] h-[22px] shrink-0 border flex items-center justify-center ${on ? 'bg-m-ink border-m-ink text-white' : 'border-m-ash/50 text-transparent group-hover:border-m-ink'}`}>
                          <Check size={13} strokeWidth={2.6} />
                        </span>
                        <span className="flex-1 text-[17px] leading-tight font-bold pt-0.5">{s.name}</span>
                        {s.desde !== undefined ? (
                          <span className="shrink-0 flex flex-col gap-1 text-right">
                            <span className="text-[17px] leading-tight font-bold tabular-nums">desde {formatMxn(s.desde)}</span>
                            <span className="text-[12.5px] leading-tight font-medium text-m-ash">{s.unidad}</span>
                          </span>
                        ) : (
                          <span className="m-label shrink-0 pt-1 text-right text-m-ash">Se cotiza<br />en visita</span>
                        )}
                      </span>
                      {s.desc && <span className="pl-9 text-[14px] leading-normal font-medium text-m-ash max-w-[476px]">{s.desc}</span>}
                      {quienes.length > 0 && (
                        <span className="pl-9 flex flex-wrap items-center gap-x-4 gap-y-2">
                          {quienes.map(p => (
                            <span key={p.id} className="flex items-center gap-2 text-[12.5px] font-semibold">
                              <LogoPerfil p={p} className="w-7 h-7 shrink-0 text-[10px]" />
                              {p.name}
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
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
            <Link href={solicitarHref} className={`${BTN_INK} h-14 lg:self-start lg:px-14`}>
              Continuar con mi solicitud
            </Link>
            <Link href={proyectoHref} className={`${BTN_LINE} h-14 lg:self-start lg:px-10`}>
              Publicar un proyecto a mi medida
            </Link>
            <p className="px-1 pt-2 text-[12.5px] leading-normal font-medium text-m-ash max-w-[460px]">
              Tu pago queda resguardado hasta que confirmas. Garantía I mendly de hasta {formatMxn(PLAN.guaranteeCap)}.
            </p>
          </section>
        </div>
      </div>

      {/* Barra con lo elegido: lleva a la solicitud */}
      {(marcados.length > 0 || sel) && (
        <div className="m-fade fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] lg:bottom-0 z-[60] bg-m-ink text-white">
          <div className="mx-auto max-w-[1440px] px-5 lg:px-14 h-[68px] flex items-center justify-between gap-4">
            <p aria-live="polite" className="min-w-0 flex flex-col gap-0.5">
              <span className="text-[15px] leading-tight font-bold truncate">
                {marcados.length === 0 ? 'Elige un servicio' : marcados.length === 1 ? servicios.find(s => s.id === marcados[0])?.name : `${marcados.length} servicios`}
              </span>
              <span className="text-[12.5px] leading-tight font-medium text-white/65 truncate">{sel ? `Con ${sel.name}` : 'Con quien te recomendemos'}</span>
            </p>
            <Link href={solicitarHref} className="m-label m-on-ink shrink-0 h-11 px-6 inline-flex items-center bg-white text-m-ink hover:bg-m-paper">
              Continuar
            </Link>
          </div>
        </div>
      )}

      <MaisonFooter />
      <ClientNav hideOnDesktop />
    </main>
  );
}
