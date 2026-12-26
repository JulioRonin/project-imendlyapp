"use client";

import { useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { findContactInfo } from '@/lib/tablero';
import { formatMxn, isTier, providerTakeHome } from '@/lib/pricing';
import type { Servicio } from '@/lib/oficios';
import { useMiPerfil, type MiPerfil } from '@/hooks/useMiPerfil';
import { BarraGuardar, CAMPO, CampoPro, CargandoPro, Pagina } from '@/components/provider/pro-ui';
import { BTN_LINE } from '@/components/client/maison';

interface Fila {
  clave: string;
  id: string | null;         // fila en la base; null = nueva
  catalogo: Servicio | null; // servicio del catálogo de I mendly, o propio
  activo: boolean;
  nombre: string;
  desc: string;
  visita: boolean;           // se cotiza en visita
  precio: string;
  unidad: string;            // "recámara", "visita de 4 horas"
}

const norm = (t: string) => t.trim().toLowerCase();
const sinPor = (u: string) => u.replace(/^por\s+/i, '');
const PRECIO_MIN = 100;

function filasDe(p: MiPerfil): Fila[] {
  const usados = new Set<string>();
  const deCatalogo = (p.oficio?.services ?? []).map((c): Fila => {
    const s = p.servicios.find(x => norm(x.name) === norm(c.name));
    if (s) usados.add(s.id);
    return {
      clave: c.id, id: s?.id ?? null, catalogo: c, activo: !!s, nombre: c.name,
      desc: s?.description ?? '', visita: s ? !!s.is_quote : c.desde === undefined,
      precio: s && !s.is_quote ? String(Number(s.price)) : '', unidad: s?.unit || sinPor(c.unidad ?? 'servicio'),
    };
  });
  const propios = p.servicios.filter(s => !usados.has(s.id)).map((s): Fila => ({
    clave: s.id, id: s.id, catalogo: null, activo: true, nombre: s.name, desc: s.description ?? '',
    visita: !!s.is_quote, precio: s.is_quote ? '' : String(Number(s.price)), unidad: s.unit || 'servicio',
  }));
  return [...deCatalogo, ...propios];
}

export default function ServiciosPage() {
  const { perfil, error, recargar } = useMiPerfil();
  if (!perfil) return <CargandoPro error={error} onReintentar={recargar} />;
  // Al guardar cambian los ids: la llave vuelve a montar el editor con lo guardado
  return <Editor key={perfil.servicios.map(s => s.id).join()} p={perfil} onGuardado={recargar} />;
}

function Editor({ p, onGuardado }: { p: MiPerfil; onGuardado: () => void }) {
  const [filas, setFilas] = useState(() => filasDe(p));
  const [base, setBase] = useState(() => JSON.stringify(filasDe(p)));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const tier = isTier(p.tier) ? p.tier : 'verificado';

  const cambiar = (clave: string, c: Partial<Fila>) => {
    setFilas(fs => fs.map(f => (f.clave === clave ? { ...f, ...c } : f)));
    setError(null);
    setAviso(null);
  };
  const agregar = () => setFilas(fs => [...fs, { clave: crypto.randomUUID(), id: null, catalogo: null, activo: true, nombre: '', desc: '', visita: false, precio: '', unidad: 'servicio' }]);

  const guardar = async () => {
    const activas = filas.filter(f => f.activo);
    const sinNombre = activas.find(f => f.nombre.trim().length < 4);
    const sinPrecio = activas.find(f => !f.visita && !(Number(f.precio) >= PRECIO_MIN));
    const nombres = activas.map(f => norm(f.nombre));
    const contacto = findContactInfo(activas.map(f => `${f.nombre} ${f.desc}`).join(' · '));
    const problema =
      sinNombre ? 'Escribe el nombre de cada servicio.' :
      sinPrecio ? `Pon un precio de al menos ${formatMxn(PRECIO_MIN)} a "${sinPrecio.nombre}", o márcalo para cotizar en visita.` :
      new Set(nombres).size !== nombres.length ? 'Hay dos servicios con el mismo nombre.' :
      contacto ? `Quita ${contacto} de tus servicios.` : null;
    if (problema) { setError(problema); return; }

    setGuardando(true);
    setError(null);
    const datos = (f: Fila) => ({
      provider_id: p.id, name: f.nombre.trim(), price: f.visita ? 0 : Number(f.precio), is_range: false, max_price: null,
      unit: f.unidad.trim() || 'servicio', category: p.categoria || null, description: f.desc.trim() || null, is_quote: f.visita,
    });
    const quitar = filas.filter(f => !f.activo && f.id).map(f => f.id!);
    const viejas = activas.filter(f => f.id).map(f => ({ id: f.id!, ...datos(f) }));
    const nuevas = activas.filter(f => !f.id).map(datos);
    // Primero lo que se agrega y cambia; al final lo que se quita, para no perder nada si algo falla
    for (const paso of [
      () => (viejas.length ? supabase.from('provider_services').upsert(viejas) : null),
      () => (nuevas.length ? supabase.from('provider_services').insert(nuevas) : null),
      () => (quitar.length ? supabase.from('provider_services').delete().in('id', quitar) : null),
    ]) {
      const r = await paso();
      if (r?.error) {
        console.error(r.error);
        setGuardando(false);
        setError('No pudimos guardar tus servicios. Intenta de nuevo.');
        return;
      }
    }
    setGuardando(false);
    setBase(JSON.stringify(filas));
    setAviso('Servicios guardados');
    onGuardado();
  };

  return (
    <Pagina titulo="Servicios" texto="Marca lo que ofreces y ponle precio. Si depende de medidas o materiales, déjalo para cotizar en visita.">
      <ul className="flex flex-col gap-3">
        {filas.map(f => {
          const n = Number(f.precio);
          return (
            <li key={f.clave} className={`border bg-m-paper ${f.activo ? 'border-m-ink' : 'border-m-rule'}`}>
              {f.catalogo ? (
                <button type="button" role="checkbox" aria-checked={f.activo} onClick={() => cambiar(f.clave, { activo: !f.activo })} className="w-full flex items-start gap-4 p-5 text-left cursor-pointer">
                  <span aria-hidden className={`mt-px w-6 h-6 shrink-0 border flex items-center justify-center ${f.activo ? 'bg-m-ink border-m-ink text-white' : 'border-m-ash/50 text-transparent'}`}><Check size={14} strokeWidth={2.6} /></span>
                  <span className="flex flex-col gap-1.5">
                    <span className="text-[17px] leading-tight font-bold">{f.nombre}</span>
                    <span className="text-[13.5px] leading-normal font-medium text-m-ash">{f.catalogo.desc}</span>
                  </span>
                </button>
              ) : (
                <div className="p-5 pb-0 flex flex-col gap-4">
                  <div className="flex items-end gap-3">
                    <div className="flex-1"><CampoPro id={`n-${f.clave}`} label="Nombre del servicio">
                      <input id={`n-${f.clave}`} maxLength={60} value={f.nombre} onChange={e => cambiar(f.clave, { nombre: e.target.value })} placeholder="Ej. Barniz de puertas" className={CAMPO} />
                    </CampoPro></div>
                    <button type="button" aria-label={`Quitar ${f.nombre || 'servicio'}`} onClick={() => (f.id ? cambiar(f.clave, { activo: false }) : setFilas(fs => fs.filter(x => x.clave !== f.clave)))} className={`w-[52px] h-[52px] shrink-0 border flex items-center justify-center cursor-pointer ${f.activo ? 'border-m-rule hover:border-m-ink' : 'hidden'}`}>
                      <Trash2 size={17} strokeWidth={1.8} />
                    </button>
                  </div>
                  {!f.activo && <p className="pb-5 text-[13.5px] font-semibold">Se quitará al guardar. <button type="button" onClick={() => cambiar(f.clave, { activo: true })} className="underline underline-offset-4 cursor-pointer">Deshacer</button></p>}
                </div>
              )}
              {f.activo && (
                <div className={`px-5 pb-5 flex flex-col gap-4 ${f.catalogo ? 'md:pl-[60px]' : 'pt-4'}`}>
                  {!f.catalogo && (
                    <CampoPro id={`d-${f.clave}`} label="Qué incluye">
                      <input id={`d-${f.clave}`} maxLength={160} value={f.desc} onChange={e => cambiar(f.clave, { desc: e.target.value })} placeholder="En una frase" className={CAMPO} />
                    </CampoPro>
                  )}
                  <div role="group" aria-label={`Cómo cobras ${f.nombre}`} className="self-start flex border border-m-rule">
                    {[false, true].map(v => (
                      <button key={String(v)} type="button" aria-pressed={f.visita === v} onClick={() => cambiar(f.clave, { visita: v })} className={`h-11 px-4 text-[13.5px] font-bold cursor-pointer ${f.visita === v ? 'bg-m-ink text-white' : 'text-m-ash hover:text-m-ink'}`}>
                        {v ? 'Cotizo en visita' : 'Tengo precio'}
                      </button>
                    ))}
                  </div>
                  {!f.visita && (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <CampoPro id={`p-${f.clave}`} label="Precio (MXN)">
                          <input id={`p-${f.clave}`} inputMode="numeric" value={f.precio} onChange={e => cambiar(f.clave, { precio: e.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder={f.catalogo?.desde ? String(f.catalogo.desde) : '800'} className={`${CAMPO} tabular-nums`} />
                        </CampoPro>
                        <CampoPro id={`u-${f.clave}`} label="Por">
                          <input id={`u-${f.clave}`} maxLength={30} value={f.unidad} onChange={e => cambiar(f.clave, { unidad: e.target.value })} placeholder="pieza" className={CAMPO} />
                        </CampoPro>
                      </div>
                      <p className="text-[13.5px] leading-normal font-medium text-m-ash">
                        {n >= PRECIO_MIN
                          ? <>Recibes <strong className="font-bold text-m-ink">{formatMxn(providerTakeHome(n, tier).net)}</strong> después de la comisión con IVA. Es el precio que se cobra si te reservan directo.</>
                          : 'Es el precio que se cobra si te reservan directo.'}
                      </p>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" onClick={agregar} className={`${BTN_LINE} mt-5 h-[52px] px-6 cursor-pointer`}><Plus size={15} /> Agregar otro servicio</button>
      <BarraGuardar visible={JSON.stringify(filas) !== base || !!error} guardando={guardando} aviso={aviso} error={error} onGuardar={guardar} />
    </Pagina>
  );
}
