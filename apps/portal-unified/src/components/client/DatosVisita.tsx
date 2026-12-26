"use client";

import { useState } from 'react';
import { CalendarDays, Loader2, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fechaHora } from '@/lib/agenda';

const CAMPO = 'w-full h-[52px] px-4 bg-m-ground border border-m-rule text-[15px] font-medium text-m-ink placeholder:text-m-ash/70 outline-none focus:border-m-ink';

/** ¿La orden ya tiene a dónde ir? Las que vienen de un proyecto nacen sin dirección. */
export const faltaDireccion = (o: { address?: string | null }) => !o.address || /pendiente/i.test(o.address);

/**
 * Fecha y dirección de la orden, para el cliente. Si falta la dirección
 * (órdenes que nacen de una cotización) la pide aquí: sin ella el
 * profesional no sabe a dónde llegar.
 */
export function DatosVisita({ order, onSaved }: {
  order: { id: string; status: string; address?: string | null; scheduled_date?: string | null };
  onSaved: () => void;
}) {
  const falta = faltaDireccion(order);
  const abierta = !['cancelled', 'completed'].includes(order.status);
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (texto.trim().length < 8) { setError('Escribe calle, número y colonia.'); return; }
    setGuardando(true);
    setError(null);
    const { error: err } = await supabase.from('orders').update({ address: `${texto.trim()}, Ciudad Juárez` }).eq('id', order.id);
    setGuardando(false);
    if (err) { setError('No pudimos guardarla. Intenta de nuevo.'); return; }
    setEditando(false);
    onSaved();
  };

  return (
    <section className="bg-m-paper border border-m-rule p-6 flex flex-col gap-4">
      <p className="flex items-start gap-3 text-[15px] font-bold">
        <CalendarDays size={18} strokeWidth={1.8} className="shrink-0 mt-px" />
        {order.scheduled_date ? fechaHora(order.scheduled_date) : 'La fecha la acuerdas con tu profesional'}
      </p>
      {!falta && !editando && (
        <p className="flex items-start gap-3 text-[15px] font-bold">
          <MapPin size={18} strokeWidth={1.8} className="shrink-0 mt-px" />
          <span className="flex-1">{order.address}</span>
          {abierta && (
            <button type="button" onClick={() => { setTexto((order.address ?? '').replace(/, Ciudad Juárez$/, '')); setEditando(true); }} className="text-[13px] font-semibold underline underline-offset-4 cursor-pointer">
              Cambiar
            </button>
          )}
        </p>
      )}
      {abierta && (falta || editando) && (
        <form onSubmit={guardar} className="flex flex-col gap-3">
          <label htmlFor="dv-dir" className="text-[15px] font-bold">{falta ? '¿A qué dirección va tu profesional?' : 'Nueva dirección'}</label>
          <input id="dv-dir" autoComplete="street-address" value={texto} onChange={e => setTexto(e.target.value)} placeholder="Calle, número y colonia" className={CAMPO} />
          {error && <p role="alert" className="text-[13px] font-semibold text-error">{error}</p>}
          <button type="submit" disabled={guardando} className="m-label h-12 px-6 self-start bg-m-ink text-white inline-flex items-center cursor-pointer disabled:opacity-60">
            {guardando ? <Loader2 size={15} className="animate-spin" aria-label="Guardando" /> : 'Guardar dirección'}
          </button>
        </form>
      )}
    </section>
  );
}
