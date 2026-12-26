"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ClipboardList, Newspaper, User, Plus } from 'lucide-react';

const ITEMS = [
  { href: '/cliente', icon: Home, label: 'Inicio', exact: true, also: '/cliente/oficios' },
  // 'ordenes' cubre la ruta de detalle /cliente/ordenes/[id]
  { href: '/cliente/orders', icon: ClipboardList, label: 'Órdenes', also: '/cliente/ordenes' },
  { href: '/cliente/proyectos', icon: Newspaper, label: 'Proyectos' },
  { href: '/cliente/profile', icon: User, label: 'Perfil' },
] as { href: string; icon: typeof Home; label: string; exact?: boolean; also?: string }[];

/**
 * Barra inferior del portal de clientes: plana, con línea superior y el alta
 * de proyecto al centro. Las pantallas que ya llevan el encabezado completo
 * la ocultan en escritorio (hideOnDesktop).
 */
export function ClientNav({ hideOnDesktop = false }: { hideOnDesktop?: boolean }) {
  const pathname = usePathname();

  const isActive = (item: (typeof ITEMS)[number]) =>
    (item.exact ? pathname === item.href : pathname.startsWith(item.href)) ||
    (item.also ? pathname.startsWith(item.also) : false);

  const renderItem = (item: (typeof ITEMS)[number]) => {
    const active = isActive(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? 'page' : undefined}
        className={`relative flex-1 h-16 flex flex-col items-center justify-center gap-1.5 ${active ? 'text-m-ink' : 'text-m-ash hover:text-m-ink'}`}
      >
        <span aria-hidden className={`absolute top-0 inset-x-5 h-0.5 bg-m-ink ${active ? 'opacity-100' : 'opacity-0'}`} />
        <item.icon size={19} strokeWidth={active ? 2.1 : 1.7} />
        <span className="text-[9.5px] leading-none font-bold uppercase tracking-[0.12em]">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav
      aria-label="Navegación del cliente"
      className={`m-scope fixed bottom-0 inset-x-0 z-[70] bg-m-paper border-t border-m-rule pb-[env(safe-area-inset-bottom)] ${hideOnDesktop ? 'lg:hidden' : ''}`}
    >
      <div className="mx-auto max-w-xl flex items-center px-1">
        {ITEMS.slice(0, 2).map(renderItem)}
        <Link
          href="/cliente/proyectos/nuevo"
          aria-label="Publicar un proyecto"
          className="m-on-ink mx-2 w-12 h-12 shrink-0 bg-m-ink text-white flex items-center justify-center hover:bg-black"
        >
          <Plus size={20} strokeWidth={2} />
        </Link>
        {ITEMS.slice(2).map(renderItem)}
      </div>
    </nav>
  );
}
