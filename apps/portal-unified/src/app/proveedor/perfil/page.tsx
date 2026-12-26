"use client";

import { useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { PROJECT_ZONES, findContactInfo } from '@/lib/tablero';
import { prepararImagen, rutaEnBucket, type Encuadre } from '@/lib/imagen';
import { useMiPerfil, type MiPerfil } from '@/hooks/useMiPerfil';
import { BarraGuardar, Bloque, CAMPO, CampoPro, CargandoPro, Pagina } from '@/components/provider/pro-ui';
import { BTN_LINE } from '@/components/client/maison';

const MAX_FOTOS = 12;

export default function PerfilPage() {
  const { perfil, error, recargar } = useMiPerfil();
  if (!perfil) return <CargandoPro error={error} onReintentar={recargar} />;
  return <Editor key={perfil.id} inicial={perfil} onCambio={recargar} />;
}

function Editor({ inicial, onCambio }: { inicial: MiPerfil; onCambio: () => void }) {
  const [f, setF] = useState({
    negocio: inicial.negocio, lema: inicial.lema, acerca: inicial.acerca,
    experiencia: inicial.experiencia ? String(inicial.experiencia) : '', telefono: inicial.telefono, zonas: inicial.zonas,
  });
  const [guardado, setGuardado] = useState(f);
  const [logo, setLogo] = useState(inicial.logo);
  const [archivoLogo, setArchivoLogo] = useState<File | null>(null);
  const [encuadre, setEncuadre] = useState<Encuadre>('completo');
  const [ocupado, setOcupado] = useState<null | 'guardar' | 'logo' | 'fotos'>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorFotos, setErrorFotos] = useState<string | null>(null);
  const inputLogo = useRef<HTMLInputElement>(null);
  const inputFotos = useRef<HTMLInputElement>(null);

  const cambio = JSON.stringify(f) !== JSON.stringify(guardado);
  const set = (p: Partial<typeof f>) => { setF(v => ({ ...v, ...p })); setAviso(null); setError(null); };
  const nombre = f.negocio.trim() || inicial.nombre;

  const guardar = async () => {
    const contacto = findContactInfo(`${f.negocio} ${f.lema} ${f.acerca}`);
    if (contacto) { setError(`Quita ${contacto}: los clientes te contactan desde la app.`); return; }
    if (f.telefono && f.telefono.length !== 10) { setError('El celular lleva 10 dígitos.'); return; }
    if (f.zonas.length === 0) { setError('Elige al menos una zona.'); return; }
    setOcupado('guardar');
    setError(null);
    const [a, b] = await Promise.all([
      supabase.from('providers').update({
        business_name: f.negocio.trim() || null, tagline: f.lema.trim() || null, about: f.acerca.trim() || null,
        experience_years: Number(f.experiencia) || 0, zones: f.zonas,
      }).eq('id', inicial.id),
      supabase.from('users').update({ phone: f.telefono || null }).eq('id', inicial.id),
    ]);
    setOcupado(null);
    if (a.error || b.error) {
      console.error(a.error ?? b.error);
      setError('No pudimos guardar. Intenta de nuevo.');
      return;
    }
    setGuardado(f);
    setAviso('Perfil guardado');
    onCambio();
  };

  const subirLogo = async (file: File, modo: Encuadre) => {
    setOcupado('logo');
    setError(null);
    try {
      const blob = await prepararImagen(file, { lado: 640, cuadrada: modo });
      const ruta = `${inicial.id}/logo-${Date.now()}.jpg`;
      const { error: e1 } = await supabase.storage.from('avatars').upload(ruta, blob, { contentType: 'image/jpeg' });
      if (e1) throw e1;
      const url = supabase.storage.from('avatars').getPublicUrl(ruta).data.publicUrl;
      const { error: e2 } = await supabase.from('providers').update({ logo_url: url }).eq('id', inicial.id);
      if (e2) throw e2;
      const anterior = logo ? rutaEnBucket(logo, 'avatars') : null;
      if (anterior?.startsWith(`${inicial.id}/logo-`)) await supabase.storage.from('avatars').remove([anterior]);
      setLogo(url);
      setArchivoLogo(file);
      setEncuadre(modo);
      setAviso('Logo guardado');
      onCambio();
    } catch (e) {
      console.error(e);
      setError(e instanceof Error && e.message.startsWith('No pudimos') ? e.message : 'No pudimos subir el logo. Intenta de nuevo.');
    } finally {
      setOcupado(null);
    }
  };

  const subirFotos = async (files: FileList) => {
    const cupo = MAX_FOTOS - inicial.fotos.length;
    const lista = Array.from(files).slice(0, cupo);
    setOcupado('fotos');
    setErrorFotos(files.length > cupo ? `Solo caben ${MAX_FOTOS} fotos; subimos las primeras ${cupo}.` : null);
    for (const file of lista) {
      try {
        const blob = await prepararImagen(file, { lado: 1600 });
        const ruta = `${inicial.id}/${crypto.randomUUID()}.jpg`;
        const { error: e1 } = await supabase.storage.from('portfolio').upload(ruta, blob, { contentType: 'image/jpeg' });
        if (e1) throw e1;
        const { error: e2 } = await supabase.from('provider_portfolio')
          .insert({ provider_id: inicial.id, image_url: supabase.storage.from('portfolio').getPublicUrl(ruta).data.publicUrl });
        if (e2) throw e2;
      } catch (e) {
        console.error(e);
        setErrorFotos(e instanceof Error && e.message.startsWith('No pudimos') ? e.message : `No pudimos subir "${file.name}". Intenta de nuevo.`);
      }
    }
    setOcupado(null);
    onCambio();
  };

  const borrarFoto = async (id: string, url: string) => {
    if (!confirm('¿Quitar esta foto de tu perfil?')) return;
    const { error: e } = await supabase.from('provider_portfolio').delete().eq('id', id);
    if (e) { setErrorFotos('No pudimos quitar la foto.'); return; }
    const ruta = rutaEnBucket(url, 'portfolio');
    if (ruta) await supabase.storage.from('portfolio').remove([ruta]);
    onCambio();
  };

  return (
    <Pagina
      titulo="Mi perfil"
      texto="Es lo que ve el cliente antes de elegirte."
      accion={<Link href={`/cliente/providers/${inicial.id}`} className={`${BTN_LINE} h-12 px-6 self-start md:self-auto`}>Ver como cliente</Link>}
    >
      <Bloque titulo="Tu marca" nota="Así apareces en la ficha de tu oficio, junto a los demás profesionales.">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="w-[150px] shrink-0 flex flex-col gap-3">
            <span className="relative w-[150px] h-[150px] bg-m-tile flex items-center justify-center overflow-hidden text-[34px] font-bold text-m-ash">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {logo ? <img src={logo} alt="Tu logo" className="absolute inset-0 w-full h-full object-cover" /> : <span aria-hidden>{nombre.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>}
              {ocupado === 'logo' && <span className="absolute inset-0 bg-m-paper/80 flex items-center justify-center"><Loader2 size={22} className="animate-spin" aria-label="Subiendo logo" /></span>}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] leading-tight font-bold break-words">{nombre}</span>
              <span className="text-[12.5px] leading-tight font-medium text-m-ash break-words">{f.lema.trim() || inicial.oficio?.name || inicial.categoria}</span>
            </span>
          </div>
          <div className="flex-1 min-w-0 flex flex-col gap-3 items-start">
            <input ref={inputLogo} type="file" accept="image/*" className="hidden" aria-label="Elegir logo" onChange={e => { const x = e.target.files?.[0]; if (x) subirLogo(x, encuadre); e.target.value = ''; }} />
            <button type="button" disabled={!!ocupado} onClick={() => inputLogo.current?.click()} className={`${BTN_LINE} h-12 px-6 cursor-pointer disabled:opacity-50`}>
              {logo ? 'Cambiar logo' : 'Subir logo'}
            </button>
            {archivoLogo && (
              <div role="group" aria-label="Encuadre del logo" className="flex border border-m-rule">
                {(['completo', 'recortar'] as const).map(m => (
                  <button key={m} type="button" aria-pressed={encuadre === m} disabled={!!ocupado} onClick={() => subirLogo(archivoLogo, m)}
                    className={`h-10 px-4 text-[13px] font-bold cursor-pointer ${encuadre === m ? 'bg-m-ink text-white' : 'text-m-ash hover:text-m-ink'}`}>
                    {m === 'completo' ? 'Completo' : 'Llenar cuadro'}
                  </button>
                ))}
              </div>
            )}
            <p className="text-[13.5px] leading-normal font-medium text-m-ash max-w-[340px]">Un cuadro con tu logo o una foto tuya, sin teléfono ni redes. Si no tienes logo, usamos tus iniciales.</p>
          </div>
        </div>
        <CampoPro id="p-negocio" label="Nombre comercial" cuenta={`${f.negocio.length}/40`}>
          <input id="p-negocio" maxLength={40} value={f.negocio} onChange={e => set({ negocio: e.target.value })} placeholder={inicial.nombre} className={CAMPO} />
        </CampoPro>
        <CampoPro id="p-lema" label="En pocas palabras" cuenta={`${f.lema.length}/40`}>
          <input id="p-lema" maxLength={40} value={f.lema} onChange={e => set({ lema: e.target.value })} placeholder="Ej. Clósets y cocinas a medida" className={CAMPO} />
        </CampoPro>
      </Bloque>

      <Bloque id="acerca" titulo="Sobre ti">
        <CampoPro id="p-acerca" label="Quién eres y cómo trabajas" cuenta={`${f.acerca.length}/600`}>
          <textarea id="p-acerca" rows={5} maxLength={600} value={f.acerca} onChange={e => set({ acerca: e.target.value })} placeholder="Qué haces mejor, con qué materiales trabajas y qué puede esperar el cliente." className={`${CAMPO} h-auto py-3.5 leading-normal resize-y`} />
        </CampoPro>
        <div className="grid sm:grid-cols-2 gap-5">
          <CampoPro id="p-exp" label="Años de experiencia">
            <input id="p-exp" inputMode="numeric" value={f.experiencia} onChange={e => set({ experiencia: e.target.value.replace(/\D/g, '').slice(0, 2) })} placeholder="8" className={CAMPO} />
          </CampoPro>
          <CampoPro id="p-tel" label="Celular (10 dígitos)">
            <input id="p-tel" type="tel" inputMode="numeric" value={f.telefono} onChange={e => set({ telefono: e.target.value.replace(/\D/g, '').slice(0, 10) })} placeholder="656 123 4567" className={`${CAMPO} tabular-nums`} />
          </CampoPro>
        </div>
        <p className="-mt-2 text-[13px] font-medium text-m-ash">Tu celular no se publica. El cliente lo ve cuando la orden queda confirmada.</p>
      </Bloque>

      <Bloque id="fotos" titulo="Fotos de tus trabajos" nota="Tres o más ayudan mucho. Usa trabajos tuyos, con buena luz y sin datos de contacto.">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {inicial.fotos.map(x => (
            <figure key={x.id} className="relative aspect-square bg-m-tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.image_url} alt={x.title || 'Trabajo realizado'} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
              <button type="button" onClick={() => borrarFoto(x.id, x.image_url)} aria-label="Quitar foto" className="absolute top-0 right-0 w-10 h-10 bg-m-ink text-white flex items-center justify-center cursor-pointer">
                <X size={16} />
              </button>
            </figure>
          ))}
          {inicial.fotos.length < MAX_FOTOS && (
            <button type="button" disabled={!!ocupado} onClick={() => inputFotos.current?.click()} className="aspect-square border border-m-ink flex flex-col items-center justify-center gap-2 text-[13px] font-bold cursor-pointer hover:bg-m-ground disabled:opacity-50">
              {ocupado === 'fotos' ? <Loader2 size={20} className="animate-spin" aria-label="Subiendo fotos" /> : <><Plus size={20} />Agregar</>}
            </button>
          )}
        </div>
        <input ref={inputFotos} type="file" accept="image/*" multiple className="hidden" aria-label="Elegir fotos" onChange={e => { if (e.target.files?.length) subirFotos(e.target.files); e.target.value = ''; }} />
        {errorFotos && <p role="alert" className="text-[13.5px] font-semibold text-error">{errorFotos}</p>}
      </Bloque>

      <Bloque titulo="Dónde trabajas">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Zonas">
          {[...new Set([...PROJECT_ZONES, ...f.zonas])].map(z => {
            const on = f.zonas.includes(z);
            return (
              <button key={z} type="button" aria-pressed={on} onClick={() => set({ zonas: on ? f.zonas.filter(x => x !== z) : [...f.zonas, z] })}
                className={`h-11 px-4 border text-[14px] font-semibold cursor-pointer ${on ? 'bg-m-ink border-m-ink text-white' : 'bg-m-ground border-m-rule hover:border-m-ink'}`}>
                {z}
              </button>
            );
          })}
        </div>
      </Bloque>

      <p className="pt-2 text-[13px] leading-normal font-medium text-m-ash">
        Tu oficio es {inicial.oficio?.name ?? inicial.categoria}. Para cambiarlo o agregar otro, escribe a soporte@imendly.com.
      </p>

      <BarraGuardar visible={cambio || !!error} guardando={ocupado === 'guardar'} aviso={aviso} error={error} onGuardar={guardar} />
    </Pagina>
  );
}
