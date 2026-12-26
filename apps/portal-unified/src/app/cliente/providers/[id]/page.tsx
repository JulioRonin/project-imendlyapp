"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PLAN, formatMxn } from '@/lib/pricing';
import { oficioDeCategoria } from '@/lib/oficios';
import { hora12, type Horario } from '@/lib/agenda';
import { perfilDe, type Perfil } from '@/hooks/usePerfiles';
import { LogoPerfil } from '@/components/client/LogoPerfil';
import { ClientNav } from '@/components/client/ClientNav';
import { MaisonHeader, MaisonFooter, BTN_INK, BTN_LINE } from '@/components/client/maison';

interface Datos {
  perfil: Perfil;
  activo: boolean;
  categoria: string;
  acerca: string;
  experiencia: number;
  zonas: string[];
  rating: number;
  reviews: { id: string; rating: number; comment: string | null; created_at: string }[];
  fotos: { id: string; image_url: string; title: string | null }[];
  horario: Horario[];
}

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

/** Perfil público de un profesional: su marca, sus servicios, sus trabajos y lo que opinan de él. */
export default function PerfilPublico() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<Datos | null>(null);
  const [estado, setEstado] = useState<'cargando' | 'listo' | 'no-existe' | 'error'>('cargando');
  const [foto, setFoto] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const [p, f, r, h] = await Promise.all([
        supabase.from('providers').select('*, users ( full_name, avatar_url ), provider_services ( * )').eq('id', id).maybeSingle(),
        supabase.from('provider_portfolio').select('id, image_url, title').eq('provider_id', id).order('created_at', { ascending: false }),
        supabase.from('reviews').select('id, rating, comment, created_at').eq('provider_id', id).order('created_at', { ascending: false }).limit(20),
        supabase.from('provider_availability').select('day_of_week, start_time, end_time').eq('provider_id', id).eq('is_active', true),
      ]);
      if (!alive) return;
      if (p.error) { console.error(p.error); setEstado('error'); return; }
      if (!p.data) { setEstado('no-existe'); return; }
      const categoria = p.data.categories?.[0] || p.data.category || '';
      setD({
        perfil: perfilDe(p.data, oficioDeCategoria(categoria)),
        activo: p.data.account_status === 'active' && !!p.data.is_verified,
        categoria,
        acerca: p.data.about ?? '',
        experiencia: Number(p.data.experience_years) || 0,
        zonas: p.data.zones ?? [],
        rating: Number(p.data.rating) || 0,
        reviews: r.data ?? [],
        fotos: f.data ?? [],
        horario: (h.data ?? []) as Horario[],
      });
      setEstado('listo');
    })();
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (!foto) return;
    const cerrar = (e: KeyboardEvent) => { if (e.key === 'Escape') setFoto(null); };
    window.addEventListener('keydown', cerrar);
    return () => window.removeEventListener('keydown', cerrar);
  }, [foto]);

  const oficio = d ? oficioDeCategoria(d.categoria) : undefined;
  const solicitar = (s?: string) => oficio
    ? `/cliente/oficios/${oficio.slug}/solicitar?pro=${id}${s ? `&s=${s}` : ''}`
    : '/cliente/proyectos/nuevo';

  if (estado !== 'listo' || !d) {
    return (
      <main className="m-scope min-h-screen bg-m-ground text-m-ink">
        <MaisonHeader />
        {estado === 'cargando' ? (
          <div className="mx-auto max-w-[880px] px-5 pt-10 flex gap-5" aria-label="Cargando perfil">
            <span className="w-28 h-28 bg-m-tile animate-pulse" /><span className="flex-1 flex flex-col gap-3"><span className="h-8 w-2/3 bg-m-tile animate-pulse" /><span className="h-4 w-1/3 bg-m-tile animate-pulse" /></span>
          </div>
        ) : (
          <div className="mx-auto max-w-[880px] px-5 pt-16 flex flex-col gap-4 items-start">
            <h1 className="text-[32px] leading-tight font-bold tracking-[-0.03em]">{estado === 'error' ? 'No pudimos cargar este perfil' : 'Este perfil ya no está disponible'}</h1>
            {estado === 'error'
              ? <button type="button" onClick={() => window.location.reload()} className={`${BTN_INK} h-[52px] px-8 cursor-pointer`}>Reintentar</button>
              : <Link href="/cliente#oficios" className={`${BTN_INK} h-[52px] px-8`}>Ver los oficios</Link>}
          </div>
        )}
      </main>
    );
  }

  const { perfil: p } = d;
  const datos = [
    ['Calificación', d.reviews.length ? `${d.rating.toFixed(1)} de 5` : 'Nuevo en I mendly'],
    ['Experiencia', d.experiencia ? `${d.experiencia} ${d.experiencia === 1 ? 'año' : 'años'}` : '–'],
    ['Zonas', d.zonas.length ? `${d.zonas.slice(0, 3).join(', ')}${d.zonas.length > 3 ? ` y ${d.zonas.length - 3} más` : ''}` : 'Ciudad Juárez'],
  ].filter(([, v]) => v !== '–');
  const horario = [1, 2, 3, 4, 5, 6, 0].map(n => d.horario.find(h => h.day_of_week === n)).filter(Boolean) as Horario[];

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-44 lg:pb-24 overflow-x-clip">
      <MaisonHeader />

      <div className="mx-auto max-w-[880px] px-5 md:px-10 pb-14">
        <Link href={oficio ? `/cliente/oficios/${oficio.slug}` : '/cliente'} className="inline-flex items-center gap-2 py-5 text-[13.5px] font-semibold hover:text-m-ash">
          <ArrowLeft size={16} strokeWidth={1.8} /> {oficio ? oficio.name : 'Inicio'}
        </Link>

        <header className="m-fade flex flex-col sm:flex-row sm:items-center gap-6 pb-9">
          <LogoPerfil p={p} className="w-32 h-32 sm:w-40 sm:h-40 shrink-0 text-[34px]" />
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[38px] sm:text-[50px] leading-[1] font-bold tracking-[-0.03em]">{p.name}</h1>
            <p className="text-[15.5px] leading-normal font-medium text-m-ash">{p.lema || oficio?.name || d.categoria}</p>
            {d.activo && <p className="text-[13.5px] font-bold">Admitido por I mendly: identidad y antecedentes revisados</p>}
          </div>
        </header>

        <dl className="border-y border-m-ink grid sm:grid-cols-3">
          {datos.map(([k, v], n) => (
            <div key={k} className={`py-4 flex sm:flex-col items-baseline justify-between sm:justify-start gap-1.5 ${n ? 'border-t sm:border-t-0 sm:border-l border-m-rule sm:pl-5' : ''}`}>
              <dt className="text-[13.5px] font-medium text-m-ash">{k}</dt>
              <dd className="text-[15.5px] leading-snug font-bold text-right sm:text-left">{v}</dd>
            </div>
          ))}
        </dl>

        {d.acerca && <p className="pt-8 text-[16px] leading-[1.6] font-medium whitespace-pre-line max-w-[620px]">{d.acerca}</p>}

        {d.fotos.length > 0 && (
          <section className="pt-11">
            <h2 className="pb-4 text-[24px] font-bold tracking-[-0.02em]">Trabajos</h2>
            <div className="-mx-5 px-5 md:mx-0 md:px-0 flex md:grid md:grid-cols-3 gap-2.5 overflow-x-auto no-scrollbar snap-x">
              {d.fotos.map(x => (
                <button key={x.id} type="button" onClick={() => setFoto(x.image_url)} aria-label={`Ampliar ${x.title || 'foto del trabajo'}`} className="relative shrink-0 w-[72vw] max-w-[300px] md:w-auto md:max-w-none aspect-[4/5] bg-m-tile overflow-hidden snap-start cursor-pointer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.image_url} alt={x.title || `Trabajo de ${p.name}`} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </section>
        )}

        <section className="pt-11">
          <h2 className="pb-4 text-[24px] font-bold tracking-[-0.02em]">Servicios y precios</h2>
          <ul className="border-y border-m-ink">
            {p.servicios.map((s, n) => (
              <li key={s.id} className={`py-5 flex items-start justify-between gap-5 ${n ? 'border-t border-m-rule' : ''}`}>
                <span className="flex flex-col gap-1.5">
                  <span className="text-[17px] leading-tight font-bold">{s.name}</span>
                  {s.desc && <span className="text-[14px] leading-normal font-medium text-m-ash max-w-[440px]">{s.desc}</span>}
                  {d.activo && <Link href={solicitar(s.id)} className="self-start py-1 text-[13.5px] font-bold underline underline-offset-4">Solicitar</Link>}
                </span>
                <span className="shrink-0 flex flex-col gap-1 text-right">
                  {s.desde !== undefined
                    ? <><span className="text-[17px] leading-tight font-bold tabular-nums">{formatMxn(s.desde)}</span><span className="text-[12.5px] font-medium text-m-ash">{s.unidad}</span></>
                    : <span className="text-[13.5px] leading-tight font-semibold text-m-ash">Se cotiza<br />en visita</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {horario.length > 0 && (
          <section className="pt-11">
            <h2 className="pb-4 text-[24px] font-bold tracking-[-0.02em]">Horario</h2>
            <ul className="flex flex-wrap gap-2">
              {horario.map(h => (
                <li key={h.day_of_week} className="bg-m-paper border border-m-rule px-4 py-3 flex flex-col gap-1">
                  <span className="text-[14px] font-bold">{DIAS[h.day_of_week]}</span>
                  <span className="text-[12.5px] font-medium text-m-ash tabular-nums">{hora12(h.start_time)} a {hora12(h.end_time)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {d.reviews.length > 0 && (
          <section className="pt-11">
            <h2 className="pb-4 text-[24px] font-bold tracking-[-0.02em]">Lo que dicen sus clientes</h2>
            <ul className="border-y border-m-ink">
              {d.reviews.map((r, n) => (
                <li key={r.id} className={`py-5 flex flex-col gap-2 ${n ? 'border-t border-m-rule' : ''}`}>
                  <span className="flex items-center gap-3">
                    <span className="flex gap-0.5" role="img" aria-label={`${r.rating} de 5`}>{[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className={i <= Math.round(r.rating) ? 'fill-m-ink text-m-ink' : 'text-m-rule'} />)}</span>
                    <span className="text-[12.5px] font-medium text-m-ash">{new Date(r.created_at).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</span>
                  </span>
                  {r.comment && <p className="text-[15px] leading-normal font-medium">{r.comment}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {d.activo ? (
          <section className="max-lg:hidden pt-12 flex items-center gap-5">
            <Link href={solicitar()} className={`${BTN_INK} h-14 px-12`}>Solicitar a {p.name}</Link>
            <p className="text-[13px] leading-normal font-medium text-m-ash max-w-[340px]">Tu pago queda resguardado hasta que confirmas. Garantía de hasta {formatMxn(PLAN.guaranteeCap)}.</p>
          </section>
        ) : (
          <p className="mt-12 bg-m-paper border border-m-rule p-5 text-[14.5px] font-semibold">Este profesional no recibe solicitudes por ahora. {oficio && <Link href={`/cliente/oficios/${oficio.slug}`} className="underline underline-offset-4">Ver otros de {oficio.short.toLowerCase()}</Link>}</p>
        )}
      </div>

      {d.activo && (
        <div className="lg:hidden fixed inset-x-0 bottom-[calc(64px+env(safe-area-inset-bottom))] z-[60] bg-m-ink">
          <Link href={solicitar()} className="m-label m-on-ink h-[60px] flex items-center justify-center text-white">Solicitar</Link>
        </div>
      )}

      {foto && (
        <div role="dialog" aria-modal="true" aria-label="Foto ampliada" className="m-fade fixed inset-0 z-[90] bg-m-ink/95 flex flex-col items-center justify-center p-4 gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto} alt={`Trabajo de ${p.name}`} className="max-w-full max-h-[82vh] object-contain" />
          <button type="button" autoFocus onClick={() => setFoto(null)} className={`${BTN_LINE} m-on-ink h-12 px-8 border-white text-white cursor-pointer`}>Cerrar</button>
        </div>
      )}

      <MaisonFooter />
      <ClientNav hideOnDesktop />
    </main>
  );
}
