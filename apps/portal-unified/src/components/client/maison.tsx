"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useSession } from '@/hooks/useSession';
import { AuthSheet } from '@/components/auth/AuthSheet';
import { LEGAL_LINKS } from '@/lib/legal';

/** Botón principal: rectángulo de tinta con rótulo en versalitas. */
export const BTN_INK =
  'm-label m-on-ink inline-flex items-center justify-center gap-2 bg-m-ink text-white hover:bg-black';
/** Botón secundario: contorno de tinta. */
export const BTN_LINE =
  'm-label inline-flex items-center justify-center gap-2 border border-m-ink text-m-ink hover:bg-m-ink hover:text-white';
/** Botón cuadrado de ícono (flechas de paginación). */
export const BTN_ICON =
  'w-11 h-11 shrink-0 inline-flex items-center justify-center border border-m-rule text-m-ink hover:border-m-ink';

const NAV = [
  { href: '/cliente#oficios', label: 'Oficios' },
  { href: '/cliente/proyectos', label: 'Proyectos' },
  { href: LEGAL_LINKS.garantia, label: 'Garantía' },
  { href: '/proveedor/onboarding', label: 'Profesionales' },
];

const MENU = [
  { href: '/cliente#oficios', label: 'Oficios' },
  { href: '/cliente/orders', label: 'Mis órdenes' },
  { href: '/cliente/proyectos', label: 'Mis proyectos' },
  { href: '/cliente/proyectos/nuevo', label: 'Publicar un proyecto' },
  { href: '/cliente/profile', label: 'Mi perfil' },
];

/**
 * Encabezado del portal de clientes: marca, navegación, acceso y menú.
 * Lleva su propia hoja de acceso: "Entrar" nunca saca al cliente de la página.
 */
export function MaisonHeader() {
  const { user } = useSession();
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const logout = async () => {
    setMenuOpen(false);
    await supabase.auth.signOut();
  };

  return (
    <>
      <header className="h-16 md:h-[72px] flex items-stretch border-b border-m-rule bg-m-ground text-m-ink">
        <Link
          href="/cliente"
          className="flex items-center px-5 md:px-10 text-[18px] md:text-[20px] font-extrabold tracking-[-0.01em] border-r border-m-rule"
        >
          I mendly
        </Link>

        <nav aria-label="Principal" className="hidden md:flex flex-1 items-center justify-center gap-11">
          {NAV.map((n, i) => (
            <Link
              key={n.href}
              href={n.href}
              className={`py-3.5 text-[14px] hover:text-m-ink ${i === 0 ? 'font-bold text-m-ink' : 'font-semibold text-m-ash'}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <span className="flex-1 md:hidden" />

        {user ? (
          <Link href="/cliente/profile" className="m-label flex items-center px-[18px] md:px-8 md:border-l border-m-rule hover:text-m-ash">
            Mi cuenta
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="m-label flex items-center px-[18px] md:px-8 md:border-l border-m-rule hover:text-m-ash"
          >
            Entrar
          </button>
        )}
        <button
          type="button"
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="w-16 md:w-[72px] flex items-center justify-center border-l border-m-rule hover:text-m-ash"
        >
          <Menu size={20} strokeWidth={1.8} />
        </button>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menú"
          className="m-fade fixed inset-0 z-[80] flex flex-col bg-m-ground text-m-ink overflow-y-auto"
        >
          <div className="h-16 md:h-[72px] shrink-0 flex items-stretch border-b border-m-rule">
            <span className="flex items-center px-5 md:px-10 text-[18px] md:text-[20px] font-extrabold tracking-[-0.01em] border-r border-m-rule">
              I mendly
            </span>
            <span className="flex-1" />
            <button
              type="button"
              aria-label="Cerrar menú"
              autoFocus
              onClick={() => setMenuOpen(false)}
              className="w-16 md:w-[72px] flex items-center justify-center border-l border-m-rule hover:text-m-ash"
            >
              <X size={20} strokeWidth={1.8} />
            </button>
          </div>

          <nav aria-label="Menú" className="flex-1 w-full max-w-3xl mx-auto px-5 md:px-10 pt-6">
            {MENU.map((m, i) => (
              <Link
                key={m.href}
                href={m.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-baseline gap-4 py-5 border-b border-m-rule hover:text-m-ash"
              >
                <span className="m-label text-m-ash w-6">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[26px] md:text-[32px] font-bold tracking-[-0.025em] leading-none">{m.label}</span>
              </Link>
            ))}
          </nav>

          <div className="w-full max-w-3xl mx-auto px-5 md:px-10 pt-8 pb-10 flex flex-col gap-5">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Link href={LEGAL_LINKS.garantia} onClick={() => setMenuOpen(false)} className="m-label py-2 underline underline-offset-4">Garantía</Link>
              <Link href="/proveedor/onboarding" onClick={() => setMenuOpen(false)} className="m-label py-2 underline underline-offset-4">¿Eres profesional?</Link>
              <Link href={LEGAL_LINKS.terminos} onClick={() => setMenuOpen(false)} className="m-label py-2 text-m-ash">Términos</Link>
              <Link href={LEGAL_LINKS.privacidad} onClick={() => setMenuOpen(false)} className="m-label py-2 text-m-ash">Privacidad</Link>
            </div>
            {user ? (
              <button type="button" onClick={logout} className={`${BTN_LINE} h-14 w-full md:w-64`}>
                Cerrar sesión
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { setMenuOpen(false); setAuthOpen(true); }}
                className={`${BTN_INK} h-14 w-full md:w-64`}
              >
                Entrar o crear cuenta
              </button>
            )}
          </div>
        </div>
      )}

      <AuthSheet
        open={authOpen}
        initialMode="login"
        onClose={() => setAuthOpen(false)}
        onAuthed={() => setAuthOpen(false)}
      />
    </>
  );
}

/** Pie del portal: acceso de profesionales y documentos legales. */
export function MaisonFooter() {
  return (
    <footer className="mx-auto max-w-[1440px] px-5 md:px-10 pt-2 pb-10">
      <div className="border-t border-m-rule pt-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <Link href="/proveedor/onboarding" className="m-label py-2 underline underline-offset-4 self-start">
          ¿Eres profesional?
        </Link>
        <nav aria-label="Legal" className="flex flex-wrap gap-x-6 gap-y-2 text-m-ash">
          <Link href={LEGAL_LINKS.terminos} className="m-label py-2 hover:text-m-ink">Términos</Link>
          <Link href={LEGAL_LINKS.privacidad} className="m-label py-2 hover:text-m-ink">Privacidad</Link>
          <Link href={LEGAL_LINKS.garantia} className="m-label py-2 hover:text-m-ink">Garantía</Link>
          <Link href={LEGAL_LINKS.profesionales} className="m-label py-2 hover:text-m-ink">Profesionales</Link>
        </nav>
      </div>
      <p className="mt-4 text-[12px] font-medium text-m-ash">
        © {new Date().getFullYear()} I mendly · Ciudad Juárez, Chihuahua
      </p>
    </footer>
  );
}
