import { LogoMuestra } from '@/components/client/LogoMuestra';
import type { Perfil } from '@/hooks/usePerfiles';

/** Logo cuadrado: marca de muestra, foto del profesional o sus iniciales. */
export function LogoPerfil({ p, className }: { p: Pick<Perfil, 'id' | 'name' | 'avatar' | 'muestra'>; className: string }) {
  if (p.muestra) return <LogoMuestra id={p.id} className={`block ${className}`} />;
  return (
    <span className={`relative flex items-center justify-center bg-m-tile overflow-hidden font-bold text-m-ash ${className}`}>
      {p.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.avatar} alt="" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <span aria-hidden>{p.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()}</span>
      )}
    </span>
  );
}
