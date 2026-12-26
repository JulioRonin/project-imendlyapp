import type { ReactNode } from 'react';

/** Marca de cada proveedor de muestra: fondo, tinta y símbolo en un lienzo de 100 × 100. */
const LOGOS: Record<string, { bg: string; fg: string; mark: ReactNode }> = {
  // ── Limpieza ──
  'casa-clara': {
    bg: '#DCE6E8', fg: '#21414B',
    mark: (
      <>
        <path d="M26 76V46a24 24 0 0 1 48 0v30Z" fill="none" stroke="currentColor" strokeWidth="5" />
        <circle cx="50" cy="48" r="9" fill="currentColor" />
        <path d="M26 76h48" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
      </>
    ),
  },
  'lino-agua': {
    bg: '#21414B', fg: '#EAE2D2',
    mark: (
      <>
        <path d="M50 20c13 17 21 28 21 38a21 21 0 0 1-42 0c0-10 8-21 21-38Z" fill="currentColor" />
        <path d="M35 57c5-5 10-5 15 0s10 5 15 0M37 67c4-4 9-4 13 0s9 4 13 0" fill="none" stroke="#21414B" strokeWidth="3.5" />
      </>
    ),
  },
  albor: {
    bg: '#EBCFA8', fg: '#3B2917',
    mark: (
      <>
        <path d="M28 60a22 22 0 0 1 44 0Z" fill="currentColor" />
        <path d="M20 69h60M30 78h40" stroke="currentColor" strokeWidth="4" />
        <path d="M50 22v9M24 34l6 6M76 34l-6 6" stroke="currentColor" strokeWidth="4" />
      </>
    ),
  },
  // ── Climas ──
  'brisa-norte': {
    bg: '#1F3B3E', fg: '#DCEBE7',
    mark: (
      <path
        d="M22 42h38a10 10 0 1 0-10-10M22 54h48a10 10 0 1 1-10 10M22 66h24a8 8 0 1 1-8 8"
        fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"
      />
    ),
  },
  'nueve-grados': {
    bg: '#F7F5F1', fg: '#1B1A18',
    mark: (
      <>
        <circle cx="44" cy="42" r="15" fill="none" stroke="currentColor" strokeWidth="8" />
        <path d="M59 42c0 18-7 29-19 36" fill="none" stroke="currentColor" strokeWidth="8" />
        <circle cx="74" cy="29" r="5.5" fill="none" stroke="currentColor" strokeWidth="4" />
      </>
    ),
  },
  'taller-polar': {
    bg: '#BDD2D8', fg: '#16323B',
    mark: (
      <g stroke="currentColor" strokeWidth="4.5" fill="none">
        {[0, 60, 120].map(a => (
          <path key={a} d="M50 20v60M41 27l9 9 9-9M41 73l9-9 9 9" transform={`rotate(${a} 50 50)`} />
        ))}
      </g>
    ),
  },
  // ── Electricidad ──
  filamento: {
    bg: '#1B1A18', fg: '#F0C46A',
    mark: (
      <>
        <path d="M39 66c-9-6-13-13-13-21a24 24 0 0 1 48 0c0 8-4 15-13 21Z" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M43 66V52c-7 0-7-10 0-10 5 0 5 10 7 10s2-10 7-10c7 0 7 10 0 10v14" fill="none" stroke="currentColor" strokeWidth="3.2" />
        <path d="M41 74h18M44 81h12" stroke="currentColor" strokeWidth="4.5" />
      </>
    ),
  },
  'punto-de-luz': {
    bg: '#F0C46A', fg: '#1B1A18',
    mark: (
      <>
        <circle cx="50" cy="50" r="10" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="4.5">
          {[0, 45, 90, 135, 180, 225, 270, 315].map(a => (
            <path key={a} d="M50 32V21" transform={`rotate(${a} 50 50)`} />
          ))}
        </g>
      </>
    ),
  },
  'linea-viva': {
    bg: '#F7F5F1', fg: '#BF432C',
    mark: <path d="M18 54h16l9-26 14 46 9-20h16" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="miter" />,
  },
  // ── Carpintería ──
  'mono-atelier': {
    bg: '#8A5A36', fg: '#F8ECDD',
    mark: (
      <>
        {/* M ensamblada: dos postes y una cola de milano */}
        <path d="M22 76V26h13v50ZM65 76V26h13v50Z" fill="currentColor" />
        <path d="M39 26h22L50 56Z" fill="currentColor" />
      </>
    ),
  },
  'veta-sur': {
    bg: '#E8D5BA', fg: '#5A3921',
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="4">
        <ellipse cx="50" cy="50" rx="6" ry="9" />
        <ellipse cx="50" cy="50" rx="14" ry="19" />
        <path d="M28 78c-6-18-6-38 0-56M72 78c6-18 6-38 0-56" />
        <path d="M18 78c-5-18-5-38 0-56M82 78c5-18 5-38 0-56" />
      </g>
    ),
  },
  'taller-encino': {
    bg: '#2F3C2D', fg: '#EAE2D2',
    mark: (
      <>
        <path d="M29 45c0-12 9-18 21-18s21 6 21 18Z" fill="currentColor" />
        <path d="M33 50h34c0 14-8 22-17 29-9-7-17-15-17-29Z" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M50 27v-9" stroke="currentColor" strokeWidth="5" />
      </>
    ),
  },
  // ── Interiores ──
  'home-interiores': {
    bg: '#B3583B', fg: '#FCF2EA',
    mark: (
      <>
        <path d="M22 46 50 22l28 24" fill="none" stroke="currentColor" strokeWidth="6" />
        <path d="M35 78V48M35 62c4-7 30-9 30 5v11" fill="none" stroke="currentColor" strokeWidth="7" />
      </>
    ),
  },
  'muro-blanco': {
    bg: '#F7F5F1', fg: '#1B1A18',
    mark: (
      <path
        d="M24 28h52v44H24ZM24 42.7h52M24 57.3h52M50 28v14.7M37 42.7v14.6M63 42.7v14.6M50 57.3V72"
        fill="none" stroke="currentColor" strokeWidth="4"
      />
    ),
  },
  'plano-cero': {
    bg: '#5C6957', fg: '#F2EFE6',
    mark: (
      <>
        <ellipse cx="50" cy="50" rx="19" ry="27" fill="none" stroke="currentColor" strokeWidth="6" />
        <path d="M20 50h60" stroke="currentColor" strokeWidth="6" />
      </>
    ),
  },
};

/** Logo de un proveedor de muestra. Decorativo: el nombre siempre va escrito al lado. */
export function LogoMuestra({ id, className = '' }: { id: string; className?: string }) {
  const l = LOGOS[id];
  if (!l) return null;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className={className} style={{ background: l.bg, color: l.fg }}>
      {l.mark}
    </svg>
  );
}
