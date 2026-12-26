"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BTN_INK } from '@/components/client/maison';

const CAMPO = 'w-full h-[52px] px-4 bg-m-paper border border-m-rule text-[15px] font-medium text-m-ink placeholder:text-m-ash/70 outline-none focus:border-m-ink';

/**
 * Recuperar la contraseña, para clientes y profesionales.
 * Sin enlace: pide el correo y manda las instrucciones.
 * Desde el enlace del correo: Supabase abre la sesión y aquí se elige la nueva.
 */
export default function RestablecerPage() {
  const router = useRouter();
  const [modo, setModo] = useState<'pedir' | 'enviado' | 'nueva' | 'lista'>('pedir');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const vencido = /error_description=/.test(window.location.hash);
    const { data: sub } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === 'INITIAL_SESSION' && vencido) setError('El enlace ya venció o se usó antes. Pide uno nuevo.');
      if (evento === 'PASSWORD_RECOVERY') { setModo('nueva'); setError(null); }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const pedir = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    const { error: e1 } = await supabase.auth.resetPasswordForEmail(correo.trim(), {
      redirectTo: `${window.location.origin}/restablecer`,
    });
    setCargando(false);
    if (e1) { setError('No pudimos enviar el correo. Espera un minuto e intenta de nuevo.'); return; }
    setModo('enviado');
  };

  const cambiar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (clave.length < 8) { setError('Usa al menos 8 caracteres.'); return; }
    setCargando(true);
    setError(null);
    const { data, error: e1 } = await supabase.auth.updateUser({ password: clave });
    if (e1 || !data.user) {
      setCargando(false);
      setError(/different|same/i.test(e1?.message ?? '') ? 'Elige una contraseña distinta a la anterior.' : 'No pudimos cambiarla. Pide un enlace nuevo.');
      return;
    }
    const { data: u } = await supabase.from('users').select('role').eq('id', data.user.id).maybeSingle();
    setModo('lista');
    setCargando(false);
    setTimeout(() => router.replace(u?.role === 'provider' ? '/proveedor' : '/cliente'), 1200);
  };

  const TITULO = { pedir: 'Recupera tu acceso', enviado: 'Revisa tu correo', nueva: 'Elige tu nueva contraseña', lista: 'Contraseña cambiada' }[modo];

  return (
    <main className="m-scope min-h-[100dvh] bg-m-ground text-m-ink">
      <header className="h-16 flex items-stretch border-b border-m-rule">
        <Link href="/cliente" aria-label="Volver al inicio" className="w-16 flex items-center justify-center border-r border-m-rule hover:text-m-ash">
          <ArrowLeft size={19} strokeWidth={1.8} />
        </Link>
        <span className="flex items-center px-5 text-[18px] font-extrabold tracking-[-0.01em]">I mendly</span>
      </header>
      <div className="mx-auto max-w-[440px] px-5 pt-14 flex flex-col gap-6">
        <h1 className="text-[34px] leading-[1.05] font-bold tracking-[-0.03em]">{TITULO}</h1>

        {modo === 'pedir' && (
          <form onSubmit={pedir} className="flex flex-col gap-4">
            <p className="text-[14.5px] leading-normal font-medium text-m-ash">Escribe el correo de tu cuenta y te mandamos un enlace para elegir una contraseña nueva.</p>
            <label htmlFor="r-correo" className="m-label text-m-ash">Correo</label>
            <input id="r-correo" type="email" required autoComplete="email" value={correo} onChange={e => setCorreo(e.target.value)} placeholder="nombre@correo.com" className={`${CAMPO} -mt-2`} />
            <button type="submit" disabled={cargando || !correo.trim()} className={`${BTN_INK} h-[54px] cursor-pointer disabled:opacity-50`}>
              {cargando ? <Loader2 size={16} className="animate-spin" aria-label="Enviando" /> : 'Enviar enlace'}
            </button>
          </form>
        )}

        {modo === 'enviado' && (
          <p className="text-[14.5px] leading-normal font-medium text-m-ash">
            Si <span className="font-bold text-m-ink">{correo}</span> tiene cuenta, en unos minutos recibirás el enlace. Revisa también la carpeta de spam.
          </p>
        )}

        {modo === 'nueva' && (
          <form onSubmit={cambiar} className="flex flex-col gap-4">
            <label htmlFor="r-clave" className="m-label text-m-ash">Nueva contraseña</label>
            <input id="r-clave" type="password" required minLength={8} autoComplete="new-password" value={clave} onChange={e => setClave(e.target.value)} placeholder="Mínimo 8 caracteres" className={`${CAMPO} -mt-2`} />
            <button type="submit" disabled={cargando} className={`${BTN_INK} h-[54px] cursor-pointer disabled:opacity-50`}>
              {cargando ? <Loader2 size={16} className="animate-spin" aria-label="Guardando" /> : 'Guardar y entrar'}
            </button>
          </form>
        )}

        {modo === 'lista' && <p className="text-[14.5px] font-medium text-m-ash">Entrando a tu cuenta…</p>}
        {error && <p role="alert" className="text-[13.5px] font-semibold text-error">{error}</p>}
      </div>
    </main>
  );
}
