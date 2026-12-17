"use client";

import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/hooks/useSession';
import { PLAN, formatMxn } from '@/lib/pricing';
import { OFICIOS } from '@/lib/oficios';
import { ClientNav } from '@/components/client/ClientNav';
import { Reveal } from '@/components/client/ui';
import { MaisonHeader, MaisonFooter, BTN_INK, BTN_LINE, BTN_ICON } from '@/components/client/maison';

const TOTAL = OFICIOS.length;
const TOTAL_LABEL = String(TOTAL).padStart(2, '0');

/**
 * Portada del portal de clientes: un recorrido por la sala.
 * Cada punto de la foto es un oficio; al tocarlo cambia la tarjeta
 * y "Solicitar" lleva a la ficha de ese oficio. Se explora sin cuenta.
 */
export default function ClientHome() {
  const { user } = useSession();
  const [i, setI] = useState(0);
  const [profileIncomplete, setProfileIncomplete] = useState(false);

  // Aviso de perfil incompleto: sin teléfono o sin dirección no se puede solicitar
  useEffect(() => {
    let alive = true;
    const check = async () => {
      if (!user) { setProfileIncomplete(false); return; }
      const [{ data: u }, { data: addr }] = await Promise.all([
        supabase.from('users').select('phone').eq('id', user.id).single(),
        supabase.from('user_addresses').select('id').eq('user_id', user.id).limit(1),
      ]);
      if (alive) setProfileIncomplete(!u?.phone || !addr || addr.length === 0);
    };
    check();
    return () => { alive = false; };
  }, [user]);

  const sel = OFICIOS[i];
  const go = (n: number) => setI((n + TOTAL) % TOTAL);

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-24 overflow-x-hidden">
      {profileIncomplete && (
        <div className="bg-m-ink text-white">
          <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-3 flex items-center justify-between gap-4">
            <p className="text-[13px] font-semibold">
              Completa tu perfil
              <span className="hidden sm:inline font-medium text-white/60"> · teléfono y dirección para solicitar servicios</span>
            </p>
            <Link href="/cliente/profile" className="m-label m-on-ink shrink-0 h-9 px-4 inline-flex items-center bg-white text-m-ink">
              Completar
            </Link>
          </div>
        </div>
      )}

      <MaisonHeader />

      {/* ── La sala: recorrido por los oficios ── */}
      <section className="mx-auto max-w-[1440px] xl:grid xl:grid-cols-[300px_minmax(0,1fr)]">
        {/* Detalle de la silla: solo en pantallas anchas */}
        <div aria-hidden className="max-xl:hidden relative overflow-hidden bg-m-tile">
          <Image
            src="/oficios/silla.jpg"
            alt=""
            width={1250}
            height={1250}
            sizes="1250px"
            className="absolute max-w-none"
            style={{ left: -300, top: -120, width: 1250, height: 1250 }}
          />
          <span className="absolute left-[138px] top-[140px] flex items-center gap-2">
            <span className="m-round w-5 h-5 rounded-full border-[1.5px] border-white bg-white/35 m-chip-shadow" />
            <span className="m-label bg-white px-2.5 py-1.5 m-chip-shadow">Madera sólida</span>
          </span>
          <span className="absolute left-[60px] top-[520px] flex items-center gap-2">
            <span className="m-round w-5 h-5 rounded-full border-[1.5px] border-white bg-white/35 m-chip-shadow" />
            <span className="m-label bg-white px-2.5 py-1.5 m-chip-shadow">Hecho a medida</span>
          </span>
        </div>

        <div className="relative flex flex-col md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-12 md:px-10 md:pt-10 md:pb-14 md:pr-[152px] xl:pl-[72px] xl:pr-[268px]">
          {/* Titular */}
          <div className="m-fade order-1 md:order-2 px-5 pt-[26px] pb-6 md:p-0 md:pt-9 flex flex-col gap-3.5">
            <div className="flex items-baseline justify-between">
              <span className="m-label text-m-ash">Oficios / La sala</span>
              <span className="m-label text-m-ash md:hidden">Ciudad Juárez</span>
            </div>
            <h1 className="text-[46px] md:text-[62px] leading-[1.02] md:leading-[0.98] font-bold tracking-[-0.03em]">
              La casa,<br />en calma.
            </h1>
            <p className="text-[15px] leading-normal font-medium text-m-ash max-w-[320px] md:max-w-[340px]">
              Cinco oficios para tu hogar, con profesionales admitidos uno por uno. Toca un punto de la sala y descubre quién lo cuida.
            </p>
          </div>

          {/* Foto con los puntos */}
          <div className="order-2 md:order-1 md:col-span-2 relative aspect-[390/440] md:aspect-[3/2] bg-m-tile">
            <Image
              src="/oficios/sala.jpg"
              alt="Una sala en tonos piedra con sofá de lino, silla de roble, lámpara de pie y minisplit"
              fill
              preload
              sizes="(min-width: 1280px) 860px, (min-width: 768px) 80vw, 170vw"
              className="object-cover object-[45%_50%]"
            />
            {OFICIOS.map((o, idx) => {
              const on = idx === i;
              return (
                <button
                  key={o.slug}
                  type="button"
                  onClick={() => setI(idx)}
                  aria-label={`${o.num}, ${o.name}`}
                  aria-pressed={on}
                  style={{
                    '--mx': `${o.spot.m[0]}%`, '--my': `${o.spot.m[1]}%`,
                    '--dx': `${o.spot.d[0]}%`, '--dy': `${o.spot.d[1]}%`,
                  } as CSSProperties}
                  className="group absolute left-[var(--mx)] top-[var(--my)] md:left-[var(--dx)] md:top-[var(--dy)] -translate-x-[22px] -translate-y-1/2 h-11 flex items-center cursor-pointer"
                >
                  <span className="w-11 h-11 flex items-center justify-center">
                    <span
                      className={`m-round w-[30px] h-[30px] rounded-full border-[1.5px] border-white flex items-center justify-center text-[10.5px] font-bold shadow-[0_2px_10px_rgba(27,26,24,0.2)] ${
                        on ? 'bg-m-ink text-white' : 'bg-white/70 text-m-ink group-hover:bg-white'
                      }`}
                    >
                      {o.num}
                    </span>
                  </span>
                  <span className={`max-md:hidden inline-flex m-label px-2.5 py-1.5 m-chip-shadow ${on ? 'bg-m-ink text-white' : 'bg-white text-m-ink'}`}>
                    {o.short}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Paginación lateral (escritorio) */}
          <div className="max-md:hidden flex absolute top-10 right-10 xl:right-14 w-[88px] flex-col items-end gap-[18px]">
            <span className="flex items-baseline gap-1.5">
              <span className="text-[46px] leading-none font-extrabold tracking-[-0.03em] tabular-nums">{sel.num}</span>
              <span className="m-label text-m-ash">/ {TOTAL_LABEL}</span>
            </span>
            <span className="flex gap-2">
              <button type="button" onClick={() => go(i - 1)} aria-label="Oficio anterior" className={BTN_ICON}>
                <ChevronLeft size={16} strokeWidth={1.8} />
              </button>
              <button type="button" onClick={() => go(i + 1)} aria-label="Oficio siguiente" className={BTN_ICON}>
                <ChevronRight size={16} strokeWidth={1.8} />
              </button>
            </span>
            <span aria-hidden className="relative mt-6 mr-[21px] w-0.5 h-[300px] bg-m-rule">
              <span
                className="absolute left-0 w-0.5 bg-m-ink duration-500"
                style={{ top: `${(i / TOTAL) * 100}%`, height: `${100 / TOTAL}%` }}
              />
            </span>
          </div>

          {/* Tarjeta del oficio seleccionado */}
          <div className="order-3 relative -mt-11 mx-4 md:m-0 md:pt-9 bg-m-paper md:bg-transparent p-[22px] pb-6 md:p-0 md:pt-9 max-md:m-card-shadow flex flex-col gap-4">
            <div className="flex items-center justify-between md:hidden">
              <span className="flex items-baseline gap-1">
                <span className="text-[30px] leading-none font-extrabold tracking-[-0.02em] tabular-nums">{sel.num}</span>
                <span className="m-label text-m-ash">/ {TOTAL_LABEL}</span>
              </span>
              <span className="flex gap-2">
                <button type="button" onClick={() => go(i - 1)} aria-label="Oficio anterior" className={BTN_ICON}>
                  <ChevronLeft size={16} strokeWidth={1.8} />
                </button>
                <button type="button" onClick={() => go(i + 1)} aria-label="Oficio siguiente" className={BTN_ICON}>
                  <ChevronRight size={16} strokeWidth={1.8} />
                </button>
              </span>
            </div>

            <div aria-live="polite" className="flex flex-col gap-2 min-h-[84px]">
              <h2 className="text-[30px] md:text-[34px] leading-[1.05] font-bold tracking-[-0.025em]">{sel.name}</h2>
              <p className="text-[14.5px] leading-normal font-medium text-m-ash">{sel.desc}</p>
            </div>

            <div className="flex gap-7 md:gap-10 pt-1">
              <span className="flex flex-col gap-[5px]">
                <span className="m-label text-m-ash">Precio de referencia</span>
                <span className="text-[17px] font-bold">{sel.price}</span>
              </span>
              <span className="flex flex-col gap-[5px]">
                <span className="m-label text-m-ash">Profesionales</span>
                <span className="text-[17px] font-bold">Admitidos</span>
              </span>
            </div>

            <div className="flex gap-2.5">
              <Link href={`/cliente/oficios/${sel.slug}`} className={`${BTN_INK} h-[52px] flex-1 md:flex-none md:px-10`}>
                Solicitar
              </Link>
              <Link href="/cliente/proyectos/nuevo" className={`${BTN_LINE} h-[52px] px-5 max-md:hidden`}>
                Publicar proyecto
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Explora los oficios ── */}
      <section id="oficios" className="mx-auto max-w-[1440px] px-4 md:px-10 pt-[52px] md:pt-20 scroll-mt-6">
        <Reveal>
          <div className="flex items-baseline justify-between px-1 md:px-0 mb-5 md:mb-8">
            <h2 className="text-[26px] md:text-[38px] font-bold tracking-[-0.02em] md:tracking-[-0.03em]">Explora los oficios</h2>
            <span className="m-label text-m-ash">{TOTAL_LABEL}</span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 md:gap-4">
            {OFICIOS.map(o => (
              <Link key={o.slug} href={`/cliente/oficios/${o.slug}`} className="group flex flex-col gap-2.5 pb-3">
                <span className="relative block aspect-square bg-m-tile overflow-hidden">
                  <Image
                    src={o.image}
                    alt={o.alt}
                    fill
                    sizes="(min-width: 1280px) 220px, (min-width: 768px) 31vw, 46vw"
                    className="object-cover duration-700 group-hover:scale-[1.04]"
                  />
                </span>
                <span className="flex flex-col gap-[3px] px-1">
                  <span className="m-label text-m-ash">{o.num}</span>
                  <span className="text-[16px] font-bold group-hover:text-m-ash">{o.name}</span>
                </span>
              </Link>
            ))}
            <div className="flex flex-col gap-2.5 pb-3">
              <div className="aspect-square bg-m-tile flex items-end p-4">
                <span className="text-[20px] leading-[1.1] font-bold tracking-[-0.02em]">Autos<br />y fiestas</span>
              </div>
              <span className="flex flex-col gap-[3px] px-1">
                <span className="m-label text-m-ash">06 · 07</span>
                <span className="text-[16px] font-bold text-m-ash">Próximamente</span>
              </span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ── Editorial de interiores + la casa I mendly ── */}
      <section className="mx-auto max-w-[1440px] mt-7 md:mt-16 md:px-10 md:grid md:grid-cols-2 md:gap-x-4">
        <Reveal>
          <Link href="/cliente/oficios/interiores" className="group relative block aspect-square bg-m-tile overflow-hidden">
            <Image
              src="/oficios/interiores.jpg"
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover duration-700 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-x-0 top-5 md:top-9 flex flex-col items-center gap-2.5 text-center px-6">
              <span className="text-[22px] md:text-[32px] leading-[1.12] font-bold tracking-[-0.02em]">
                Muros, pisos y pintura,<br />como nuevos.
              </span>
              <span className="text-[14px] font-semibold underline underline-offset-4">Ver interiores</span>
            </span>
          </Link>
        </Reveal>

        <Reveal className="flex flex-col md:h-full">
          <div className="relative h-[300px] md:h-auto md:flex-1 md:min-h-[280px] bg-m-tile">
            <Image
              src="/oficios/sala.jpg"
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 170vw"
              className="object-cover object-[92%_60%]"
            />
          </div>
          <div className="relative -mt-[76px] mx-4 md:mx-8 bg-m-paper px-[22px] py-[26px] md:p-8 m-card-shadow flex flex-col gap-[18px]">
            <span className="m-label text-m-ash">La casa I mendly</span>
            <h2 className="text-[26px] md:text-[30px] leading-[1.08] font-bold tracking-[-0.025em]">
              Admitimos a pocos.<br />Los conocemos a todos.
            </h2>
            <ol className="flex flex-col">
              {[
                'Identidad y antecedentes revisados antes de admitir.',
                'Tu pago se libera cuando confirmas el trabajo.',
                `Garantía I mendly de hasta ${formatMxn(PLAN.guaranteeCap)}.`,
              ].map((t, n) => (
                <li key={n} className={`flex gap-3.5 border-t border-m-rule ${n === 2 ? 'pt-3.5' : 'py-3.5'}`}>
                  <span className="m-label text-m-ash pt-[3px]">{String(n + 1).padStart(2, '0')}</span>
                  <span className="text-[14.5px] leading-[1.45] font-semibold">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </section>

      {/* ── Cierre: solicitar o publicar ── */}
      <section className="mx-auto max-w-[1440px] px-4 md:px-10 pt-10 md:pt-24 pb-7 md:pb-16">
        <Reveal className="md:flex md:items-end md:justify-between md:gap-12">
          <div className="px-1 md:px-0 pb-6 md:pb-0 flex flex-col gap-3">
            <h2 className="text-[26px] md:text-[38px] leading-[1.06] font-bold tracking-[-0.025em] md:tracking-[-0.03em]">
              ¿Algo a tu medida?
            </h2>
            <p className="text-[14.5px] leading-normal font-medium text-m-ash max-w-[420px]">
              Publica tu proyecto y recibe hasta 5 ofertas de profesionales admitidos. Tú eliges con quién.
            </p>
          </div>
          <div className="flex flex-col md:flex-row gap-2.5 md:shrink-0">
            <a href="#oficios" className={`${BTN_INK} h-14 md:px-9`}>Solicitar un servicio</a>
            <Link href="/cliente/proyectos/nuevo" className={`${BTN_LINE} h-14 md:px-9`}>Publicar un proyecto</Link>
          </div>
        </Reveal>
      </section>

      <MaisonFooter />
      <ClientNav hideOnDesktop />
    </main>
  );
}
