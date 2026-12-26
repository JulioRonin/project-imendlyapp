"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatMxn } from '@/lib/pricing';
import { fechaHora } from '@/lib/agenda';
import { categoriasAfines } from '@/lib/oficios';
import { pendientesDe, useMiPerfil } from '@/hooks/useMiPerfil';
import { Bloque, CargandoPro, Pagina } from '@/components/provider/pro-ui';
import { BTN_INK, BTN_LINE } from '@/components/client/maison';

interface Resumen {
  porConfirmar: number;
  recibidoMes: number;
  proyectos: number;
  citas: { id: string; service_requested: string; scheduled_date: string; address: string | null }[];
}

/** Inicio del portal: lo que falta por configurar, lo que hay que atender hoy y el dinero del mes. */
export default function InicioProfesional() {
  const { perfil, error, recargar } = useMiPerfil();
  const [r, setR] = useState<Resumen | null>(null);
  const [errorDatos, setErrorDatos] = useState(false);
  const id = perfil?.id, categoria = perfil?.categoria;

  useEffect(() => {
    if (!id) return;
    let alive = true;
    (async () => {
      const ahora = new Date();
      const mes = new Date(ahora.getFullYear(), ahora.getMonth(), 1).toISOString();
      const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()).toISOString();
      const [a, b, c, d] = await Promise.all([
        // Una reserva sin pagar todavía no es trabajo por confirmar
        supabase.from('orders').select('id', { count: 'exact', head: true }).eq('provider_id', id).eq('status', 'pending').neq('payment_status', 'pending'),
        supabase.from('payouts').select('amount').eq('provider_id', id).eq('status', 'sent').gte('created_at', mes),
        supabase.from('orders').select('id, service_requested, scheduled_date, address').eq('provider_id', id).in('status', ['scheduled', 'in_progress']).gte('scheduled_date', hoy).order('scheduled_date').limit(3),
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'open').in('category', categoriasAfines([categoria || 'Otro'])),
      ]);
      if (!alive) return;
      if (a.error || b.error || c.error || d.error) { console.error(a.error ?? b.error ?? c.error ?? d.error); setErrorDatos(true); return; }
      setR({
        porConfirmar: a.count ?? 0,
        recibidoMes: (b.data ?? []).reduce((s, x) => s + Number(x.amount), 0),
        citas: (c.data ?? []) as Resumen['citas'],
        proyectos: d.count ?? 0,
      });
    })();
    return () => { alive = false; };
  }, [id, categoria]);

  if (!perfil) return <CargandoPro error={error} onReintentar={recargar} />;

  const pendientes = pendientesDe(perfil);
  const faltan = pendientes.filter(p => !p.listo);
  const cifras = [
    { k: 'Por confirmar', v: r ? String(r.porConfirmar) : '–', href: '/proveedor/ordenes' },
    { k: 'Proyectos de tu oficio', v: r ? String(r.proyectos) : '–', href: '/proveedor/tablero' },
    { k: 'Recibido este mes', v: r ? formatMxn(r.recibidoMes) : '–', href: '/proveedor/pagos' },
    { k: 'Calificación', v: perfil.reviews > 0 ? perfil.rating.toFixed(1) : 'Sin reseñas', href: `/cliente/providers/${perfil.id}` },
  ];

  return (
    <Pagina titulo={`Hola, ${perfil.negocio || perfil.nombre.split(' ')[0]}`} accion={<Link href={`/cliente/providers/${perfil.id}`} className={`${BTN_LINE} h-12 px-6 self-start md:self-auto`}>Ver mi perfil público</Link>}>
      {errorDatos && <p role="alert" className="mb-4 text-[14px] font-semibold text-error">No pudimos cargar tus números. Recarga la página.</p>}

      {faltan.length > 0 && (
        <Bloque titulo={`Te ${faltan.length === 1 ? 'falta 1 paso' : `faltan ${faltan.length} pasos`} para recibir clientes`}>
          <ol className="border-y border-m-ink">
            {pendientes.map((p, n) => (
              <li key={p.id} className={n ? 'border-t border-m-rule' : ''}>
                <Link href={p.href} className="group flex items-center gap-4 py-4">
                  <span aria-hidden className={`w-6 h-6 shrink-0 border flex items-center justify-center ${p.listo ? 'bg-m-ink border-m-ink text-white' : 'border-m-ash/50 text-transparent'}`}><Check size={14} strokeWidth={2.6} /></span>
                  <span className={`flex-1 text-[15.5px] font-bold ${p.listo ? 'text-m-ash' : ''}`}>{p.label}{p.listo && <span className="sr-only"> (listo)</span>}</span>
                  <ChevronRight size={17} strokeWidth={1.8} className="shrink-0 text-m-ash group-hover:text-m-ink" />
                </Link>
              </li>
            ))}
          </ol>
        </Bloque>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {cifras.map(c => (
          <Link key={c.k} href={c.href} className="bg-m-paper border border-m-rule hover:border-m-ink p-5 flex flex-col justify-between gap-5 min-h-[124px]">
            <span className="text-[13.5px] leading-tight font-semibold text-m-ash">{c.k}</span>
            <span className={`leading-none font-extrabold tracking-[-0.02em] tabular-nums ${c.v.length > 7 ? 'text-[20px]' : 'text-[30px]'}`}>{c.v}</span>
          </Link>
        ))}
      </div>

      <Bloque titulo="Tus próximas citas">
        {r && r.citas.length > 0 ? (
          <ul className="border-y border-m-ink">
            {r.citas.map((c, n) => (
              <li key={c.id} className={`py-4 flex flex-col gap-1 ${n ? 'border-t border-m-rule' : ''}`}>
                <span className="text-[16px] leading-tight font-bold first-letter:uppercase">{fechaHora(c.scheduled_date)}</span>
                <span className="text-[14px] leading-tight font-medium text-m-ash">{[c.service_requested, c.address].filter(Boolean).join(' · ')}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14.5px] leading-normal font-medium text-m-ash">{r ? 'No tienes citas agendadas.' : 'Cargando…'}</p>
        )}
        <div className="flex flex-wrap gap-2.5">
          <Link href="/proveedor/tablero" className={`${BTN_INK} h-12 px-6`}>Buscar proyectos</Link>
          <Link href="/proveedor/agenda" className={`${BTN_LINE} h-12 px-6`}>Ver agenda</Link>
        </div>
      </Bloque>
    </Pagina>
  );
}
