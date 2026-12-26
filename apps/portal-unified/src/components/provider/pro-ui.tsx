"use client";

import { useEffect, useState, type ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { BTN_INK } from '@/components/client/maison';

export const CAMPO = 'w-full h-[52px] px-4 bg-m-ground border border-m-rule text-[15px] font-medium text-m-ink placeholder:text-m-ash/70 outline-none focus:border-m-ink';

/** Marco de una página del portal: título, texto y contenido centrado. */
export function Pagina({ titulo, texto, accion, children }: { titulo: string; texto?: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <main className="m-scope flex-1 min-w-0 bg-m-ground text-m-ink pb-40">
      <div className="mx-auto max-w-[880px] px-5 md:px-10 pt-8 md:pt-12">
        <header className="flex flex-col md:flex-row md:items-end md:justify-between gap-5 pb-8">
          <div className="flex flex-col gap-2.5">
            <h1 className="text-[36px] md:text-[46px] leading-[1.02] font-bold tracking-[-0.03em]">{titulo}</h1>
            {texto && <p className="text-[14.5px] leading-normal font-medium text-m-ash max-w-[480px]">{texto}</p>}
          </div>
          {accion}
        </header>
        {children}
      </div>
    </main>
  );
}

export function Bloque({ id, titulo, nota, children }: { id?: string; titulo: string; nota?: string; children: ReactNode }) {
  return (
    <section id={id} className="bg-m-paper border border-m-rule p-[22px] md:p-8 mb-4 scroll-mt-6">
      <h2 className="text-[20px] font-bold tracking-[-0.02em]">{titulo}</h2>
      {nota && <p className="pt-1.5 text-[13.5px] leading-normal font-medium text-m-ash max-w-[520px]">{nota}</p>}
      <div className="pt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

export function CampoPro({ id, label, cuenta, children }: { id: string; label: string; cuenta?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-bold">{label}</label>
        {cuenta && <span className="text-[12px] font-medium text-m-ash tabular-nums">{cuenta}</span>}
      </div>
      {children}
    </div>
  );
}

/** Barra fija que aparece cuando hay cambios sin guardar. */
export function BarraGuardar({ visible, guardando, aviso, error, onGuardar }: {
  visible: boolean; guardando: boolean; aviso?: string | null; error?: string | null; onGuardar: () => void;
}) {
  // El aviso de "guardado" se retira solo
  const [visto, setVisto] = useState<string | null>(null);
  useEffect(() => {
    const t = setTimeout(() => setVisto(visible ? null : aviso ?? null), visible ? 0 : 3500);
    return () => clearTimeout(t);
  }, [visible, aviso]);
  if (!visible && (!aviso || visto === aviso)) return null;
  return (
    <div className="m-fade fixed bottom-0 inset-x-0 lg:left-[272px] z-40 bg-m-paper border-t border-m-rule pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-[880px] px-5 md:px-10 pr-24 lg:pr-10 h-[76px] flex items-center justify-between gap-4">
        <p role={error ? 'alert' : 'status'} className={`text-[13.5px] leading-snug font-semibold ${error ? 'text-error' : 'text-m-ash'}`}>
          {error ?? (visible ? 'Tienes cambios sin guardar' : aviso)}
        </p>
        {visible && (
          <button type="button" onClick={onGuardar} disabled={guardando} className={`${BTN_INK} h-12 px-7 shrink-0 cursor-pointer disabled:opacity-60`}>
            {guardando ? <Loader2 size={16} className="animate-spin" aria-label="Guardando" /> : 'Guardar'}
          </button>
        )}
      </div>
    </div>
  );
}

export function CargandoPro({ error, onReintentar }: { error: boolean; onReintentar: () => void }) {
  return (
    <main className="flex-1 min-h-screen bg-m-ground flex flex-col items-center justify-center gap-4 px-6 text-center">
      {error ? (
        <>
          <p className="text-[17px] font-bold text-m-ink">No pudimos cargar tu información.</p>
          <button type="button" onClick={onReintentar} className={`${BTN_INK} h-12 px-7 cursor-pointer`}>Reintentar</button>
        </>
      ) : <Loader2 size={26} className="animate-spin text-m-ash" aria-label="Cargando" />}
    </main>
  );
}
