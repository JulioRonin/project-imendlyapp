"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fechaHora, hora12 } from '@/lib/agenda';
import { useMiPerfil, type MiPerfil } from '@/hooks/useMiPerfil';
import { BarraGuardar, Bloque, CargandoPro, Pagina } from '@/components/provider/pro-ui';

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const ORDEN = [1, 2, 3, 4, 5, 6, 0];
const HORAS = Array.from({ length: 17 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`); // 6 a 22 h
const SELECT = 'h-11 px-2.5 bg-m-ground border border-m-rule text-[14px] font-semibold tabular-nums outline-none focus:border-m-ink';

interface Dia { on: boolean; ini: string; fin: string }
interface Cita { id: string; display_id: string; service_requested: string; scheduled_date: string; address: string | null; status: string; clients: { full_name: string } | null }

export default function AgendaPage() {
  const { perfil, error, recargar } = useMiPerfil();
  if (!perfil) return <CargandoPro error={error} onReintentar={recargar} />;
  return (
    <Pagina titulo="Agenda" texto="Tus citas, y los días y horas en que te pueden agendar.">
      <Citas id={perfil.id} />
      <Horario key={perfil.id} p={perfil} onGuardado={recargar} />
    </Pagina>
  );
}

function Citas({ id }: { id: string }) {
  const [citas, setCitas] = useState<Cita[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    supabase.from('orders')
      .select('id, display_id, service_requested, scheduled_date, address, status, clients:users!orders_client_id_fkey(full_name)')
      .eq('provider_id', id).in('status', ['pending', 'scheduled', 'in_progress'])
      .gte('scheduled_date', hoy.toISOString()).order('scheduled_date').limit(30)
      .then(({ data, error: e }) => {
        if (!alive) return;
        if (e) { console.error(e); setError(true); }
        setCitas((data ?? []) as unknown as Cita[]);
      });
    return () => { alive = false; };
  }, [id]);

  return (
    <Bloque titulo="Próximas citas">
      {citas === null ? (
        <div className="h-16 bg-m-tile animate-pulse" aria-label="Cargando citas" />
      ) : error ? (
        <p role="alert" className="text-[14px] font-semibold text-error">No pudimos cargar tus citas. Recarga la página.</p>
      ) : citas.length === 0 ? (
        <p className="text-[14.5px] leading-normal font-medium text-m-ash">Aún no tienes citas. Mientras llegan, revisa el <Link href="/proveedor/tablero" className="font-bold text-m-ink underline underline-offset-4">tablero de proyectos</Link>.</p>
      ) : (
        <ul className="border-y border-m-ink">
          {citas.map((c, n) => (
            <li key={c.id} className={n ? 'border-t border-m-rule' : ''}>
              <Link href="/proveedor/ordenes" className="group flex items-center gap-4 py-4">
                <span className="flex-1 min-w-0 flex flex-col gap-1">
                  <span className="text-[16px] leading-tight font-bold first-letter:uppercase">{fechaHora(c.scheduled_date)}</span>
                  <span className="text-[14px] leading-tight font-medium">{c.service_requested}</span>
                  <span className="text-[13px] leading-tight font-medium text-m-ash truncate">{[c.clients?.full_name, c.address].filter(Boolean).join(' · ')}{c.status === 'pending' ? ' · Por confirmar' : ''}</span>
                </span>
                <ChevronRight size={17} strokeWidth={1.8} className="shrink-0 text-m-ash group-hover:text-m-ink" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Bloque>
  );
}

function Horario({ p, onGuardado }: { p: MiPerfil; onGuardado: () => void }) {
  const [dias, setDias] = useState<Dia[]>(() => DIAS.map((_, d) => {
    const h = p.horario.find(x => x.day_of_week === d);
    return { on: !!h?.is_active, ini: h?.start_time?.slice(0, 5) ?? '09:00', fin: h?.end_time?.slice(0, 5) ?? '18:00' };
  }));
  const [base, setBase] = useState(() => JSON.stringify(dias));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cambiar = (d: number, c: Partial<Dia>) => { setDias(v => v.map((x, i) => (i === d ? { ...x, ...c } : x))); setError(null); setAviso(null); };
  const copiar = (d: number) => setDias(v => v.map(x => (x.on ? { ...x, ini: v[d].ini, fin: v[d].fin } : x)));

  const guardar = async () => {
    const mal = ORDEN.find(d => dias[d].on && dias[d].ini >= dias[d].fin);
    if (mal !== undefined) { setError(`El ${DIAS[mal].toLowerCase()} termina antes de empezar.`); return; }
    if (!dias.some(d => d.on)) { setError('Deja al menos un día para que te puedan agendar.'); return; }
    setGuardando(true);
    const { error: e } = await supabase.from('provider_availability').upsert(
      dias.map((d, i) => ({ provider_id: p.id, day_of_week: i, start_time: d.ini, end_time: d.fin, is_active: d.on })),
      { onConflict: 'provider_id,day_of_week' },
    );
    setGuardando(false);
    if (e) { console.error(e); setError('No pudimos guardar tu horario. Intenta de nuevo.'); return; }
    setBase(JSON.stringify(dias));
    setAviso('Horario guardado');
    onGuardado();
  };

  const primero = ORDEN.find(d => dias[d].on);

  return (
    <Bloque titulo="Tu horario" nota="Los clientes solo pueden elegir estas horas. La última cita empieza una hora antes de tu salida.">
      <ul className="border-y border-m-ink">
        {ORDEN.map((d, n) => (
          <li key={d} className={`flex flex-wrap items-center gap-x-4 gap-y-3 py-3.5 ${n ? 'border-t border-m-rule' : ''}`}>
            <button type="button" role="switch" aria-checked={dias[d].on} onClick={() => cambiar(d, { on: !dias[d].on })} className="w-[150px] h-11 flex items-center gap-3 text-left cursor-pointer">
              <span aria-hidden className={`relative w-10 h-6 shrink-0 border ${dias[d].on ? 'bg-m-ink border-m-ink' : 'border-m-ash/50'}`}>
                <span className={`absolute top-[3px] w-4 h-4 ${dias[d].on ? 'left-[19px] bg-white' : 'left-[3px] bg-m-ash/60'}`} />
              </span>
              <span className={`text-[15px] font-bold ${dias[d].on ? '' : 'text-m-ash'}`}>{DIAS[d]}</span>
            </button>
            {dias[d].on ? (
              <span className="flex items-center gap-2 text-[13.5px] font-medium text-m-ash">
                <select aria-label={`${DIAS[d]}, desde`} value={dias[d].ini} onChange={e => cambiar(d, { ini: e.target.value })} className={SELECT}>{HORAS.slice(0, -1).map(h => <option key={h} value={h}>{hora12(h)}</option>)}</select>
                a
                <select aria-label={`${DIAS[d]}, hasta`} value={dias[d].fin} onChange={e => cambiar(d, { fin: e.target.value })} className={SELECT}>{HORAS.slice(1).map(h => <option key={h} value={h}>{hora12(h)}</option>)}</select>
              </span>
            ) : <span className="text-[13.5px] font-medium text-m-ash">Descanso</span>}
            {d === primero && dias.filter(x => x.on).length > 1 && (
              <button type="button" onClick={() => copiar(d)} className="text-[13px] font-semibold underline underline-offset-4 cursor-pointer">Usar en todos</button>
            )}
          </li>
        ))}
      </ul>
      <BarraGuardar visible={JSON.stringify(dias) !== base || !!error} guardando={guardando} aviso={aviso} error={error} onGuardar={guardar} />
    </Bloque>
  );
}
