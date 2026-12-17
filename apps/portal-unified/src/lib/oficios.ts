// Catálogo de lanzamiento: los cinco oficios que el cliente ve en la portada,
// en la ficha de cada oficio y en la búsqueda. Es la única fuente de verdad
// del lado del cliente: textos, fotos, precios de referencia y a qué
// categorías de la base de datos corresponde cada oficio.

export type PrecioModo = 'fijo' | 'visita';

export interface Oficio {
  num: string;
  slug: string;
  /** Nombre completo (tarjeta de la portada). */
  name: string;
  /** Nombre corto (etiquetas sobre la foto, cuadrícula). */
  short: string;
  /** Titular de la ficha, en dos líneas. */
  title: [string, string];
  /** Una línea para la tarjeta de la portada. */
  desc: string;
  /** Párrafo de la ficha. */
  about: string;
  /** Precio de referencia. Provisional: se ajusta aquí y cambia en toda la app. */
  price: string;
  /** Cómo se define el precio en este oficio. */
  pricing: string;
  image: string;
  alt: string;
  /** Valores de providers.category / providers.categories que caen en este oficio. */
  dbCategories: string[];
  /** Categoría que se preselecciona al publicar un proyecto desde la ficha. */
  projectCategory: string;
  services: { name: string; modo: PrecioModo }[];
  /** Etiquetas sobre la foto de la ficha: posición en % y lado del texto. */
  labels: { text: string; x: number; y: number; side: 'left' | 'right' }[];
  /** Punto del oficio en la foto de la sala: [x, y] en % para móvil (recorte vertical) y escritorio (foto completa). */
  spot: { m: [number, number]; d: [number, number] };
}

export const OFICIOS: Oficio[] = [
  {
    num: '01',
    slug: 'limpieza',
    name: 'Limpieza de casa',
    short: 'Limpieza',
    title: ['Limpieza', 'de casa'],
    desc: 'Mantenimiento, limpieza profunda y post-obra.',
    about: 'Tu casa atendida por personas que conocemos. Eliges el tipo de limpieza, agendas el día y pagas dentro de la app.',
    price: 'desde $400',
    pricing: 'Precio fijo por servicio',
    image: '/oficios/limpieza.jpg',
    alt: 'Paños de lino doblados, un cepillo de madera y un atomizador de vidrio ámbar',
    dbCategories: ['Limpieza'],
    projectCategory: 'Limpieza',
    services: [
      { name: 'Limpieza de mantenimiento', modo: 'fijo' },
      { name: 'Limpieza profunda', modo: 'fijo' },
      { name: 'Lavado de salas y alfombras', modo: 'fijo' },
      { name: 'Limpieza post-obra', modo: 'visita' },
    ],
    labels: [{ text: 'Limpieza profunda', x: 67, y: 33, side: 'left' }],
    spot: { m: [75.6, 62.3], d: [72, 61.9] },
  },
  {
    num: '02',
    slug: 'climas',
    name: 'Climas',
    short: 'Climas',
    title: ['Climas', 'y minisplit'],
    desc: 'Instalación y mantenimiento de minisplit.',
    about: 'Mantenimiento, instalación y reparación de minisplit. El técnico revisa tu equipo y te confirma el precio antes de empezar.',
    price: 'desde $400',
    pricing: 'Fijo o tras revisión',
    image: '/oficios/clima.jpg',
    alt: 'Un minisplit blanco sobre fondo claro',
    dbCategories: ['Climas/AC', 'Climas', 'Aire acondicionado'],
    projectCategory: 'Climas/AC',
    services: [
      { name: 'Mantenimiento de minisplit', modo: 'fijo' },
      { name: 'Instalación de minisplit', modo: 'visita' },
      { name: 'Carga de gas refrigerante', modo: 'visita' },
      { name: 'Detección de fugas', modo: 'visita' },
    ],
    labels: [
      { text: 'Instalación', x: 30, y: 42, side: 'right' },
      { text: 'Mantenimiento', x: 52, y: 62, side: 'right' },
    ],
    spot: { m: [32.8, 16.6], d: [37.75, 16.5] },
  },
  {
    num: '03',
    slug: 'electricidad',
    name: 'Electricidad',
    short: 'Electricidad',
    title: ['Electricidad', 'para tu casa'],
    desc: 'Contactos, tableros e iluminación.',
    about: 'Desde cambiar un contacto hasta revisar el tablero. Lo sencillo tiene precio fijo; lo demás se cotiza después de una revisión.',
    price: 'desde $350',
    pricing: 'Fijo o tras revisión',
    image: '/oficios/lampara.jpg',
    alt: 'Una lámpara colgante color crema, encendida',
    dbCategories: ['Electricidad', 'Electricista'],
    projectCategory: 'Electricidad',
    services: [
      { name: 'Contactos y apagadores', modo: 'fijo' },
      { name: 'Lámparas y ventiladores', modo: 'fijo' },
      { name: 'Revisión de tablero', modo: 'visita' },
      { name: 'Cortocircuitos', modo: 'visita' },
    ],
    labels: [
      { text: 'Instalación', x: 50, y: 20, side: 'right' },
      { text: 'Iluminación', x: 50, y: 60, side: 'right' },
    ],
    spot: { m: [57.4, 44.5], d: [52.25, 44.3] },
  },
  {
    num: '04',
    slug: 'carpinteria',
    name: 'Carpintería',
    short: 'Carpintería',
    title: ['Carpintería', 'a medida'],
    desc: 'Reparación, puertas, clósets y cocinas a medida.',
    about: 'Muebles y piezas hechos para tu casa. El carpintero visita, mide y te envía el precio final. No pagas nada hasta aprobarlo.',
    price: 'desde $1,500',
    pricing: 'Precio final tras la visita',
    image: '/oficios/silla.jpg',
    alt: 'Una silla de roble hecha a mano, con respaldo curvo',
    dbCategories: ['Carpintería'],
    projectCategory: 'Carpintería',
    services: [
      { name: 'Reparación de muebles', modo: 'fijo' },
      { name: 'Puertas', modo: 'visita' },
      { name: 'Clóset a medida', modo: 'visita' },
      { name: 'Cocina integral', modo: 'visita' },
    ],
    labels: [
      { text: 'Madera sólida', x: 36, y: 20, side: 'right' },
      { text: 'Hecho a medida', x: 59.5, y: 50, side: 'right' },
    ],
    spot: { m: [32.3, 68.6], d: [37.5, 72] },
  },
  {
    num: '05',
    slug: 'interiores',
    name: 'Interiores',
    short: 'Interiores',
    title: ['Interiores', 'como nuevos'],
    desc: 'Pintura, tablaroca y pisos.',
    about: 'Pintura, tablaroca y pisos. El profesional visita el espacio, mide y te envía el precio final antes de empezar.',
    price: 'desde $50/m²',
    pricing: 'Precio final tras la visita',
    image: '/oficios/interiores.jpg',
    alt: 'Un rodillo, una llana y muestras de piso de madera',
    dbCategories: ['Interiores', 'Pintura', 'Tablaroca', 'Pisos', 'Albañilería', 'Remodelación'],
    projectCategory: 'Interiores',
    services: [
      { name: 'Pintura de interiores', modo: 'visita' },
      { name: 'Tablaroca', modo: 'visita' },
      { name: 'Pisos', modo: 'visita' },
      { name: 'Resanes y acabados', modo: 'visita' },
    ],
    labels: [
      { text: 'Pintura', x: 62, y: 40, side: 'right' },
      { text: 'Pisos', x: 34, y: 60, side: 'right' },
    ],
    spot: { m: [70.5, 30], d: [63.75, 30.4] },
  },
];

export const getOficio = (slug: string) => OFICIOS.find(o => o.slug === slug);

const norm = (s: string) => s.trim().toLowerCase();

/** Oficio al que pertenece una categoría de la base de datos, si es de los cinco. */
export function oficioDeCategoria(category: string | null | undefined): Oficio | undefined {
  if (!category) return undefined;
  const c = norm(category);
  return OFICIOS.find(o => o.slug === c || norm(o.short) === c || o.dbCategories.some(d => norm(d) === c));
}

/** ¿El profesional atiende este oficio? Revisa su categoría principal y las secundarias. */
export function atiendeOficio(
  oficio: Oficio,
  provider: { category?: string | null; categories?: string[] | null },
): boolean {
  const cats = [...(provider.categories ?? []), provider.category].filter(Boolean) as string[];
  return cats.some(c => oficio.dbCategories.some(d => norm(d) === norm(c)));
}

/** Categorías del mismo oficio: quien entra como "Interiores" también ve proyectos de pintura o pisos, y al revés. */
export function categoriasAfines(categories: string[]): string[] {
  const out = new Set(categories);
  for (const c of categories) oficioDeCategoria(c)?.dbCategories.forEach(d => out.add(d));
  return [...out];
}

// ── Alta de profesionales ───────────────────────────────────
// Especialidades que se pueden elegir al postularse. `id` es el código que se
// guarda en onboarding_applications.main_specialty y `category` el valor con
// el que queda el profesional en providers.category al aprobarlo: el mismo
// mapeo vive en la función activate_provider_on_approval (migración 15).
export interface Especialidad {
  id: string;
  oficio: string;
  name: string;
  category: string;
  subs: string[];
}

export const ESPECIALIDADES: Especialidad[] = [
  {
    id: 'limp', oficio: 'limpieza', name: 'Limpieza', category: 'Limpieza',
    subs: ['Limpieza de mantenimiento', 'Limpieza profunda', 'Limpieza post-obra', 'Lavado de salas y alfombras', 'Pulido de pisos'],
  },
  {
    id: 'clim', oficio: 'climas', name: 'Climas', category: 'Climas/AC',
    subs: ['Mantenimiento de minisplit', 'Instalación de minisplit', 'Carga de gas refrigerante', 'Detección de fugas', 'Limpieza de ductos'],
  },
  {
    id: 'elec', oficio: 'electricidad', name: 'Electricidad', category: 'Electricidad',
    subs: ['Contactos y apagadores', 'Lámparas y ventiladores', 'Revisión de tablero', 'Cortocircuitos', 'Cableado general'],
  },
  {
    id: 'carp', oficio: 'carpinteria', name: 'Carpintería', category: 'Carpintería',
    subs: ['Reparación de muebles', 'Puertas', 'Clóset a medida', 'Cocina integral', 'Restauración'],
  },
  {
    id: 'inte', oficio: 'interiores', name: 'Interiores', category: 'Interiores',
    subs: ['Pintura de interiores', 'Pintura de exteriores', 'Tablaroca', 'Pisos y azulejos', 'Resanes y acabados', 'Impermeabilización'],
  },
];

// Códigos de solicitudes anteriores al catálogo de cinco oficios: ya no se
// pueden elegir, pero siguen leyéndose bien en el panel y en la revisión.
const ESPECIALIDADES_ANTERIORES: Record<string, string> = {
  plom: 'Plomería', pint: 'Pintura', alba: 'Albañilería', fumi: 'Fumigación',
};

export const getEspecialidad = (id: string | null | undefined) =>
  ESPECIALIDADES.find(e => e.id === id);

/** Nombre legible de una especialidad a partir del código guardado. */
export function especialidadLabel(
  code: string | null | undefined,
  otherName?: string | null,
): string {
  if (!code) return 'Sin especialidad';
  if (code === 'otro') return otherName?.trim() || 'Otro oficio';
  return getEspecialidad(code)?.name ?? ESPECIALIDADES_ANTERIORES[code] ?? code;
}
