"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Check, Loader2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatMxn } from '@/lib/pricing';
import { getOficio, type Servicio } from '@/lib/oficios';
import { HORARIO_BASE, diasDisponibles, fechaISO, hora12, horasDelDia, urgencia, type Horario } from '@/lib/agenda';
import { PROJECT_ZONES, findContactInfo, genDisplayId } from '@/lib/tablero';
import { serviciosDelOficio, usePerfiles, type Perfil } from '@/hooks/usePerfiles';
import { AuthSheet } from '@/components/auth/AuthSheet';
import { LogoPerfil } from '@/components/client/LogoPerfil';
import { BTN_INK, BTN_LINE } from '@/components/client/maison';

const PASOS = ['Qué necesitas', 'Cuándo y dónde', 'Revisa y confirma'];

const CAMPO = 'w-full h-[52px] px-4 bg-m-paper border border-m-rule text-[15px] font-medium text-m-ink placeholder:text-m-ash/70 outline-none focus:border-m-ink';

interface Direccion { id: string; title: string; street: string; city: string }
interface Borrador { pro: string | null; servicios: string[]; nota: string; alRegistrarse: boolean; t: number }

const precio = (s: Servicio) => (s.desde !== undefined ? `desde ${formatMxn(s.desde)}` : 'Se cotiza en visita');

/**
 * Solicitud guiada desde la ficha de un oficio, en tres pasos.
 *  1. Profesional, servicios y nota. Se puede llenar sin cuenta.
 *  ── aquí se pide registrarse: lo que sigue son datos personales ──
 *  2. Fecha, hora y lugar.
 *  3. Resumen. Con un profesional registrado y servicios con precio sigue al
 *     pago. En los demás casos (sin profesional, de muestra, o algo que se
 *     cotiza) entra al tablero: I mendly la revisa y el oficio la cotiza.
 */
export function Solicitud({ slug }: { slug: string }) {
  const oficio = getOficio(slug)!;
  const router = useRouter();
  const params = useSearchParams();
  const { perfiles, vistaPrevia } = usePerfiles(oficio);

  const [paso, setPaso] = useState(0);
  const [proId, setProId] = useState<string | null>(params.get('pro'));
  const [elegidos, setElegidos] = useState<string[]>(params.getAll('s'));
  const [nota, setNota] = useState('');

  const [authOpen, setAuthOpen] = useState(false);
  const [cuentaAjena, setCuentaAjena] = useState(false); // sesión de profesional o admin
  const [verificando, setVerificando] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  const [horarioPro, setHorarioPro] = useState<{ id: string; horario: Horario[] } | null>(null);
  const [dia, setDia] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);

  const [zona, setZona] = useState('');
  const [colonia, setColonia] = useState('');
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [direccionId, setDireccionId] = useState<string | null>(null);
  const [nueva, setNueva] = useState({ street: '', cp: '' });
  const [faltaTelefono, setFaltaTelefono] = useState(false);
  const [telefono, setTelefono] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pro: Perfil | null = perfiles?.find(p => p.id === proId) ?? null;
  const catalogo = pro ? pro.servicios : serviciosDelOficio(oficio, perfiles);
  const servicios = catalogo.filter(s => elegidos.includes(s.id));

  /** Se reserva y se paga directo solo con un profesional registrado y servicios con precio; lo que se cotiza va al tablero. */
  const directo = !!pro && !pro.muestra && servicios.length > 0 && servicios.every(s => s.desde !== undefined);
  const pideDetalle = servicios.some(s => s.desde === undefined);
  const contacto = findContactInfo(nota);
  const faltaPaso1 =
    servicios.length === 0 ? 'Elige al menos un servicio' :
    pideDetalle && nota.trim().length < 15 ? 'Describe lo que necesitas para poder cotizarlo' :
    contacto ? `Quita ${contacto}: el contacto se comparte al confirmar` : '';

  const telefonoOk = !faltaTelefono || telefono.length === 10;
  const lugarOk = directo
    ? !!direccionId || (nueva.street.trim().length >= 5 && nueva.cp.length === 5)
    : !!zona;
  const faltaPaso2 =
    !dia ? 'Elige un día' :
    !hora ? 'Elige una hora' :
    !lugarOk ? (directo ? 'Agrega la dirección del servicio' : 'Elige tu zona') :
    !telefonoOk ? 'Escribe tu celular a 10 dígitos' : '';

  // ── Borrador: si hay que confirmar el correo, al volver sigue todo como estaba ──
  const CLAVE = `im-solicitud-${slug}`;
  const guardar = useCallback((alRegistrarse: boolean) => {
    try {
      const b: Borrador = { pro: proId, servicios: elegidos, nota, alRegistrarse, t: Date.now() };
      localStorage.setItem(CLAVE, JSON.stringify(b));
    } catch { /* sin almacenamiento disponible */ }
    // La dirección lleva la selección: el enlace del correo regresa a este punto
    const q = new URLSearchParams();
    if (proId) q.set('pro', proId);
    elegidos.forEach(s => q.append('s', s));
    window.history.replaceState(null, '', `${window.location.pathname}${q.size ? `?${q}` : ''}`);
  }, [CLAVE, proId, elegidos, nota]);

  /** Datos que necesita el paso 2. Devuelve false si la sesión no es de cliente. */
  const prepararPaso2 = useCallback(async (uid: string): Promise<boolean> => {
    const { data: perfil } = await supabase.from('users').select('role, phone').eq('id', uid).maybeSingle();
    if (perfil?.role && perfil.role !== 'client') { setCuentaAjena(true); return false; }
    setCuentaAjena(false);
    setUserId(uid);
    setFaltaTelefono(!perfil?.phone);
    const { data: dirs } = await supabase.from('user_addresses')
      .select('id, title, street, city').eq('user_id', uid).order('is_default', { ascending: false });
    setDirecciones(dirs ?? []);
    setDireccionId(d => d ?? dirs?.[0]?.id ?? null);
    return true;
  }, []);

  const irA = (n: number) => {
    setError(null);
    setPaso(n);
    window.scrollTo({ top: 0 });
  };

  // Regreso desde el correo de confirmación: recupera el borrador y avanza
  useEffect(() => {
    let alive = true;
    (async () => {
      let b: Borrador | null = null;
      try { b = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { /* noop */ }
      if (!b || Date.now() - b.t > 48 * 3600_000) return;
      const vieneElegido = new URLSearchParams(window.location.search).size > 0;
      if (alive) {
        setNota(b.nota ?? '');
        if (!vieneElegido) { setProId(b.pro ?? null); setElegidos(b.servicios ?? []); }
      }
      if (!b.alRegistrarse) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!alive || !user) return;
      try { localStorage.setItem(CLAVE, JSON.stringify({ ...b, alRegistrarse: false })); } catch { /* noop */ }
      if (await prepararPaso2(user.id) && alive) setPaso(1);
    })();
    return () => { alive = false; };
  }, [CLAVE, prepararPaso2]);

  // Horario del profesional elegido
  const conHorario = pro && !pro.muestra ? pro.id : null;
  useEffect(() => {
    if (!conHorario) return;
    let alive = true;
    supabase.from('provider_availability').select('day_of_week, start_time, end_time')
      .eq('provider_id', conHorario).eq('is_active', true)
      .then(({ data }) => { if (alive && data?.length) setHorarioPro({ id: conHorario, horario: data }); });
    return () => { alive = false; };
  }, [conHorario]);
  const horario = conHorario && horarioPro?.id === conHorario ? horarioPro.horario : HORARIO_BASE;

  const dias = useMemo(() => (paso === 1 ? diasDisponibles(horario) : []), [horario, paso]);

  const elegirPro = (id: string | null) => {
    setProId(id);
    setDia(null); setHora(null);
    // Conserva solo lo que el nuevo profesional también ofrece
    const p = perfiles?.find(x => x.id === id);
    const lista = p ? p.servicios : oficio.services;
    setElegidos(prev => prev.filter(s => lista.some(x => x.id === s)));
  };
  const alternar = (id: string) => setElegidos(prev => (prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]));

  // ── Paso 1 → 2: aquí se pide la cuenta ──
  const continuar = async () => {
    if (faltaPaso1) { setError(faltaPaso1); return; }
    setVerificando(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      guardar(true);
      setVerificando(false);
      setAuthOpen(true);
      return;
    }
    guardar(false);
    const ok = await prepararPaso2(user.id);
    setVerificando(false);
    if (ok) irA(1);
  };

  const alAutenticarse = async () => {
    setAuthOpen(false);
    guardar(false);
    const { data: { user } } = await supabase.auth.getUser();
    if (user && await prepararPaso2(user.id)) irA(1);
  };

  const cambiarCuenta = async () => {
    await supabase.auth.signOut();
    setCuentaAjena(false);
    setUserId(null);
    guardar(true);
    setAuthOpen(true);
  };

  // ── Paso 2 → 3: guarda teléfono y dirección ──
  const revisar = async () => {
    if (faltaPaso2) { setError(faltaPaso2); return; }
    if (!userId) return;
    setVerificando(true);
    setError(null);
    try {
      if (faltaTelefono) {
        const { error: e } = await supabase.from('users').update({ phone: telefono }).eq('id', userId);
        if (e) throw e;
        setFaltaTelefono(false);
      }
      if (directo && !direccionId) {
        const { data, error: e } = await supabase.from('user_addresses').insert({
          user_id: userId, title: 'Casa', street: nueva.street.trim(), city: 'Ciudad Juárez', state: 'Chihuahua', cp: nueva.cp,
          is_default: direcciones.length === 0,
        }).select('id, title, street, city').single();
        if (e) throw e;
        setDirecciones(d => [...d, data]);
        setDireccionId(data.id);
      }
      irA(2);
    } catch (e) {
      console.error(e);
      setError('No pudimos guardar tus datos. Intenta de nuevo.');
    } finally {
      setVerificando(false);
    }
  };

  // ── Paso 3: confirmar ──
  const confirmar = async () => {
    if (!dia || !hora) return;
    setEnviando(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setEnviando(false); setAuthOpen(true); return; } // la sesión expiró a medio camino

    if (directo && pro) {
      const q = new URLSearchParams({ providerId: pro.id, date: fechaISO(dia), time: hora });
      servicios.forEach(s => q.append('s', s.name));
      if (nota.trim()) q.set('nota', nota.trim());
      if (direccionId) q.set('direccion', direccionId);
      router.push(`/cliente/checkout?${q}`);
      return;
    }

    const cuando = `${dia.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}, ${hora12(hora)}`;
    const { data, error: e } = await supabase.from('projects').insert({
      display_id: genDisplayId('PRJ'),
      client_id: user.id,
      category: oficio.projectCategory,
      title: servicios.map(s => s.name).join(' + ').slice(0, 120),
      description: [
        nota.trim(),
        `Servicios: ${servicios.map(s => s.name).join(', ')}.`,
        `Fecha preferida: ${cuando}`,
        pro ? `Le interesó: ${pro.name}.` : '',
      ].filter(Boolean).join('\n'),
      zone: zona,
      neighborhood: colonia.trim() || null,
      timing: urgencia(dia),
      status: 'pending_review',
    }).select('id').single();
    if (e || !data) {
      console.error('No se pudo enviar la solicitud:', e?.message);
      setError('No pudimos enviar tu solicitud. Intenta de nuevo.');
      setEnviando(false);
      return;
    }
    try { localStorage.removeItem(CLAVE); } catch { /* noop */ }
    router.push(`/cliente/proyectos/${data.id}?published=1`);
  };

  const direccion = direcciones.find(d => d.id === direccionId);
  const conPrecio = servicios.filter(s => s.desde !== undefined);
  const suma = conPrecio.reduce((a, s) => a + (s.desde ?? 0), 0);
  const falta = paso === 0 ? faltaPaso1 : paso === 1 ? faltaPaso2 : '';

  return (
    <main className="m-scope min-h-screen bg-m-ground text-m-ink pb-40">
      <header className="sticky top-0 z-40 bg-m-ground border-b border-m-rule">
        <div className="mx-auto max-w-[640px] h-16 flex items-stretch">
          {paso === 0 ? (
            <Link href={`/cliente/oficios/${slug}`} aria-label={`Volver a ${oficio.short}`} className="w-16 flex items-center justify-center border-r border-m-rule hover:text-m-ash">
              <ArrowLeft size={19} strokeWidth={1.8} />
            </Link>
          ) : (
            <button type="button" onClick={() => irA(paso - 1)} aria-label="Paso anterior" className="w-16 flex items-center justify-center border-r border-m-rule hover:text-m-ash cursor-pointer">
              <ArrowLeft size={19} strokeWidth={1.8} />
            </button>
          )}
          <p className="flex-1 flex flex-col justify-center gap-1 px-5">
            <span className="m-label text-m-ash">{oficio.short} · Paso {paso + 1} de 3</span>
            <span className="text-[16px] leading-none font-bold">{PASOS[paso]}</span>
          </p>
          <Link href={`/cliente/oficios/${slug}`} aria-label="Salir de la solicitud" className="w-16 flex items-center justify-center border-l border-m-rule hover:text-m-ash">
            <X size={19} strokeWidth={1.8} />
          </Link>
        </div>
        <div aria-hidden className="mx-auto max-w-[640px] h-0.5 bg-m-rule">
          <span className="block h-full bg-m-ink duration-500" style={{ width: `${((paso + 1) / 3) * 100}%` }} />
        </div>
      </header>

      <div className="mx-auto max-w-[640px] px-5 pt-8">
        {/* ═══ 1 · Qué necesitas ═══ */}
        {paso === 0 && (
          <div className="m-fade flex flex-col gap-10">
            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿Con quién?</h2>
              {vistaPrevia && (
                <p className="pt-1.5 text-[13.5px] leading-normal font-medium text-m-ash">
                  Los profesionales con nombre son de muestra. Tu solicitud sí es real: la revisa I mendly y la ven los admitidos en este oficio.
                </p>
              )}
              <div role="radiogroup" aria-label="Profesional" className="mt-4 border-y border-m-ink">
                {[null, ...(perfiles ?? [])].map((p, n) => {
                  const on = (p?.id ?? null) === (pro?.id ?? null);
                  return (
                    <button
                      key={p?.id ?? 'cualquiera'}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => elegirPro(p?.id ?? null)}
                      className={`w-full flex items-center gap-4 py-3.5 text-left cursor-pointer ${n ? 'border-t border-m-rule' : ''}`}
                    >
                      {p ? (
                        <LogoPerfil p={p} className="w-12 h-12 shrink-0 text-[14px]" />
                      ) : (
                        <span className="w-12 h-12 shrink-0 bg-m-ink text-white flex items-center justify-center text-[15px] font-extrabold">Im</span>
                      )}
                      <span className="flex-1 min-w-0 flex flex-col gap-1">
                        <span className="text-[16px] leading-tight font-bold">{p ? p.name : 'El que I mendly me recomiende'}</span>
                        <span className="text-[13px] leading-tight font-medium text-m-ash">{p ? p.nota : 'Recibe hasta 5 cotizaciones y elige'}</span>
                      </span>
                      <Marca on={on} />
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿Qué servicio?</h2>
              <p className="pt-1.5 text-[13.5px] font-medium text-m-ash">Puedes elegir más de uno.</p>
              <div role="group" aria-label="Servicios" className="mt-4 border-y border-m-ink">
                {catalogo.map((s, n) => {
                  const on = elegidos.includes(s.id);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => alternar(s.id)}
                      className={`w-full flex items-start gap-4 py-4 text-left cursor-pointer ${n ? 'border-t border-m-rule' : ''}`}
                    >
                      <span className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <span className="text-[16px] leading-tight font-bold">{s.name}</span>
                        {s.desc && <span className="text-[13.5px] leading-normal font-medium text-m-ash">{s.desc}</span>}
                        <span className="text-[13.5px] leading-tight font-bold">
                          {precio(s)}{s.unidad ? <span className="font-medium text-m-ash"> {s.unidad}</span> : null}
                        </span>
                      </span>
                      <Marca on={on} />
                    </button>
                  );
                })}
              </div>
            </section>

            <section>
              <label htmlFor="sol-nota" className="block text-[22px] font-bold tracking-[-0.02em]">
                Cuéntanos más{pideDetalle ? '' : ' (opcional)'}
              </label>
              <textarea
                id="sol-nota"
                rows={4}
                maxLength={500}
                value={nota}
                onChange={e => setNota(e.target.value)}
                placeholder="Medidas, estado actual, materiales, acceso, mascotas…"
                className={`${CAMPO} mt-4 h-auto py-3.5 leading-normal resize-none`}
              />
              {contacto && <p role="alert" className="pt-2 text-[13px] font-semibold text-error">Quita {contacto}: el contacto se comparte al confirmar.</p>}
            </section>
          </div>
        )}

        {/* ═══ 2 · Cuándo y dónde ═══ */}
        {paso === 1 && (
          <div className="m-fade flex flex-col gap-10">
            <section>
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿Qué día te queda bien?</h2>
              {!directo && <p className="pt-1.5 text-[13.5px] font-medium text-m-ash">Es tu preferencia. El profesional la confirma contigo.</p>}
              <div className="mt-4 -mx-5 px-5 flex gap-2 overflow-x-auto no-scrollbar">
                {dias.map(d => {
                  const on = !!dia && fechaISO(dia) === fechaISO(d);
                  return (
                    <button
                      key={fechaISO(d)}
                      type="button"
                      aria-pressed={on}
                      aria-label={d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
                      onClick={() => { setDia(d); setHora(null); }}
                      className={`shrink-0 w-[62px] h-[84px] flex flex-col items-center justify-center gap-1.5 border cursor-pointer ${on ? 'bg-m-ink border-m-ink text-white' : 'bg-m-paper border-m-rule hover:border-m-ink'}`}
                    >
                      <span className={`m-label ${on ? 'text-white/70' : 'text-m-ash'}`}>{d.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '')}</span>
                      <span className="text-[22px] leading-none font-extrabold tabular-nums">{d.getDate()}</span>
                      <span className={`text-[11px] leading-none font-semibold ${on ? 'text-white/70' : 'text-m-ash'}`}>{d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}</span>
                    </button>
                  );
                })}
              </div>
              {dia && (
                <div className="m-fade mt-5 grid grid-cols-3 gap-2" role="group" aria-label="Hora">
                  {horasDelDia(horario, dia).map(h => (
                    <button
                      key={h}
                      type="button"
                      aria-pressed={hora === h}
                      onClick={() => setHora(h)}
                      className={`h-12 border text-[14px] font-bold tabular-nums cursor-pointer ${hora === h ? 'bg-m-ink border-m-ink text-white' : 'bg-m-paper border-m-rule hover:border-m-ink'}`}
                    >
                      {hora12(h)}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {directo ? (
              <section>
                <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿En qué dirección?</h2>
                {direcciones.length > 0 && (
                  <div role="radiogroup" aria-label="Dirección" className="mt-4 border-y border-m-ink">
                    {direcciones.map((d, n) => (
                      <button key={d.id} type="button" role="radio" aria-checked={direccionId === d.id} onClick={() => setDireccionId(d.id)}
                        className={`w-full flex items-center gap-4 py-4 text-left cursor-pointer ${n ? 'border-t border-m-rule' : ''}`}>
                        <span className="flex-1 min-w-0 flex flex-col gap-1">
                          <span className="text-[16px] leading-tight font-bold">{d.title}</span>
                          <span className="text-[13.5px] leading-tight font-medium text-m-ash truncate">{d.street}, {d.city}</span>
                        </span>
                        <Marca on={direccionId === d.id} />
                      </button>
                    ))}
                    <button type="button" role="radio" aria-checked={direccionId === null} onClick={() => setDireccionId(null)}
                      className="w-full flex items-center gap-4 py-4 text-left border-t border-m-rule cursor-pointer">
                      <span className="flex-1 text-[16px] font-bold">Otra dirección</span>
                      <Marca on={direccionId === null} />
                    </button>
                  </div>
                )}
                {direccionId === null && (
                  <div className="mt-4 flex flex-col gap-3">
                    <Campo id="sol-calle" label="Calle, número y colonia">
                      <input id="sol-calle" autoComplete="street-address" value={nueva.street} onChange={e => setNueva({ ...nueva, street: e.target.value })} placeholder="Av. de la Raza 123, Partido Senecú" className={CAMPO} />
                    </Campo>
                    <Campo id="sol-cp" label="Código postal">
                      <input id="sol-cp" inputMode="numeric" autoComplete="postal-code" value={nueva.cp} onChange={e => setNueva({ ...nueva, cp: e.target.value.replace(/\D/g, '').slice(0, 5) })} placeholder="32000" className={CAMPO} />
                    </Campo>
                    <p className="text-[13px] font-medium text-m-ash">Ciudad Juárez, Chihuahua</p>
                  </div>
                )}
              </section>
            ) : (
              <section>
                <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿En qué zona?</h2>
                <p className="pt-1.5 text-[13.5px] font-medium text-m-ash">Tu dirección exacta se comparte solo con quien elijas.</p>
                <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Zona">
                  {PROJECT_ZONES.map(z => (
                    <button key={z} type="button" aria-pressed={zona === z} onClick={() => setZona(z)}
                      className={`h-11 px-4 border text-[14px] font-semibold cursor-pointer ${zona === z ? 'bg-m-ink border-m-ink text-white' : 'bg-m-paper border-m-rule hover:border-m-ink'}`}>
                      {z}
                    </button>
                  ))}
                </div>
                <div className="mt-4">
                  <Campo id="sol-colonia" label="Colonia (opcional)">
                    <input id="sol-colonia" value={colonia} onChange={e => setColonia(e.target.value)} placeholder="Ej. Partido Senecú" className={CAMPO} />
                  </Campo>
                </div>
              </section>
            )}

            {faltaTelefono && (
              <section>
                <h2 className="text-[22px] font-bold tracking-[-0.02em]">¿A qué número te llaman?</h2>
                <div className="mt-4">
                  <Campo id="sol-tel" label="Celular, 10 dígitos">
                    <input id="sol-tel" type="tel" inputMode="numeric" autoComplete="tel-national" value={telefono} onChange={e => setTelefono(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="656 123 4567" className={`${CAMPO} tabular-nums`} />
                  </Campo>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ═══ 3 · Revisa y confirma ═══ */}
        {paso === 2 && dia && hora && (
          <div className="m-fade flex flex-col gap-8">
            <section className="flex items-center gap-4">
              {pro ? (
                <LogoPerfil p={pro} className="w-[76px] h-[76px] shrink-0 text-[20px]" />
              ) : (
                <span className="w-[76px] h-[76px] shrink-0 bg-m-ink text-white flex items-center justify-center text-[22px] font-extrabold">Im</span>
              )}
              <span className="flex flex-col gap-1.5">
                <span className="m-label text-m-ash">{oficio.name}</span>
                <span className="text-[22px] leading-tight font-bold tracking-[-0.02em]">{pro ? pro.name : 'Recomendado por I mendly'}</span>
              </span>
            </section>

            <dl className="border-y border-m-ink">
              {servicios.map(s => (
                <Renglon key={s.id} k={s.name}>
                  {precio(s)}{s.unidad && <span className="block text-[12.5px] font-medium text-m-ash">{s.unidad}</span>}
                </Renglon>
              ))}
              <Renglon k="Cuándo">
                {dia.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })}, {hora12(hora)}
              </Renglon>
              <Renglon k="Dónde">{directo ? `${direccion?.street ?? ''}, ${direccion?.city ?? ''}` : [colonia.trim(), zona].filter(Boolean).join(', ')}</Renglon>
              {nota.trim() && <Renglon k="Tu nota" largo>{nota.trim()}</Renglon>}
            </dl>

            <section className="bg-m-paper p-[22px] flex flex-col gap-2">
              <h2 className="text-[17px] font-bold">{directo ? 'Sigue el pago' : 'Todavía no pagas nada'}</h2>
              <p className="text-[14px] leading-normal font-medium text-m-ash">
                {directo
                  ? `Total de los servicios: ${formatMxn(suma)}, más la tarifa de servicio que verás desglosada. Tu pago queda resguardado hasta que confirmes que quedó bien.`
                  : 'I mendly revisa tu solicitud y la abre a los profesionales admitidos del oficio. Te llegan sus cotizaciones en "Proyectos", eliges una y ahí pagas.'}
              </p>
              {pro?.muestra && (
                <p className="text-[14px] leading-normal font-medium text-m-ash">
                  {pro.name} es un profesional de muestra, así que anotamos tu interés pero no te atenderá directamente.
                </p>
              )}
            </section>
          </div>
        )}

        {cuentaAjena && (
          <div role="alert" className="mt-8 bg-m-paper p-[22px] flex flex-col gap-3">
            <p className="text-[17px] font-bold">Esta sesión no es de cliente.</p>
            <p className="text-[14px] leading-normal font-medium text-m-ash">Para solicitar un servicio necesitas una cuenta de cliente, con otro correo. Guardamos lo que elegiste.</p>
            <button type="button" onClick={cambiarCuenta} className={`${BTN_LINE} h-[52px] px-6 self-start cursor-pointer`}>Cambiar de cuenta</button>
          </div>
        )}
      </div>

      {/* Acción fija del paso */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-m-paper border-t border-m-rule pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto max-w-[640px] px-5 py-3.5 flex flex-col gap-2.5">
          {error && <p role="alert" className="text-[13.5px] font-semibold text-error">{error}</p>}
          <div className="flex items-center gap-4">
            <p className="flex-1 min-w-0 text-[13px] leading-snug font-medium text-m-ash" aria-live="polite">
              {falta || (paso === 0
                ? <><span className="font-bold text-m-ink">{servicios.length} {servicios.length === 1 ? 'servicio' : 'servicios'}</span>{suma > 0 && ` · desde ${formatMxn(suma)}`}</>
                : paso === 1 ? 'Listo para revisar' : directo ? 'Pago resguardado' : 'Sin costo por solicitar')}
            </p>
            <button
              type="button"
              onClick={paso === 0 ? continuar : paso === 1 ? revisar : confirmar}
              disabled={verificando || enviando || perfiles === null}
              className={`${BTN_INK} h-[52px] px-7 shrink-0 cursor-pointer disabled:opacity-60 ${falta ? 'opacity-40' : ''}`}
            >
              {verificando || enviando ? <Loader2 size={16} className="animate-spin" aria-label="Cargando" /> :
                paso < 2 ? 'Continuar' : directo ? 'Continuar al pago' : 'Enviar solicitud'}
            </button>
          </div>
        </div>
      </div>

      <AuthSheet
        open={authOpen}
        reason="Crea tu cuenta para seguir"
        initialMode="signup"
        onClose={() => setAuthOpen(false)}
        onAuthed={alAutenticarse}
      />
    </main>
  );
}

function Marca({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`w-6 h-6 shrink-0 border flex items-center justify-center ${on ? 'bg-m-ink border-m-ink text-white' : 'border-m-ash/50 text-transparent'}`}>
      <Check size={14} strokeWidth={2.6} />
    </span>
  );
}

function Campo({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="m-label text-m-ash">{label}</label>
      {children}
    </div>
  );
}

function Renglon({ k, largo, children }: { k: string; largo?: boolean; children: React.ReactNode }) {
  return (
    <div className={`py-4 border-t border-m-rule first:border-t-0 flex gap-5 ${largo ? 'flex-col gap-1.5' : 'items-start justify-between'}`}>
      <dt className="text-[14px] font-medium text-m-ash">{k}</dt>
      <dd className={`text-[15px] leading-snug font-bold ${largo ? 'whitespace-pre-line font-medium' : 'text-right'}`}>{children}</dd>
    </div>
  );
}
