// Catálogo de lanzamiento: los cinco oficios que el cliente ve en la portada,
// en la ficha de cada oficio y en la búsqueda. Es la única fuente de verdad
// del lado del cliente: textos, fotos, precios de referencia y a qué
// categorías de la base de datos corresponde cada oficio.

export interface Servicio {
  id: string;
  name: string;
  /** Qué incluye, en una o dos frases. */
  desc: string;
  /** Tarifa de referencia en MXN. Sin tarifa = se cotiza en visita. */
  desde?: number;
  /** A qué corresponde la tarifa ("por visita de 4 horas", "por equipo"). */
  unidad?: string;
}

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
  /** Cómo se define el precio en este oficio. */
  pricing: string;
  image: string;
  alt: string;
  /** Valores de providers.category / providers.categories que caen en este oficio. */
  dbCategories: string[];
  /** Categoría que se preselecciona al publicar un proyecto desde la ficha. */
  projectCategory: string;
  /** Servicios con su tarifa de referencia. Las tarifas son provisionales: se ajustan aquí y cambian en toda la app. */
  services: Servicio[];
  /** Versión de la sala que resalta este oficio en la portada: foto, acercamiento y cuánto se oscurece el entorno (0 a 1). */
  scene: { image: string; alt: string; zoom: number; sombra: number };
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
    pricing: 'Con tarifa o en visita',
    image: '/oficios/limpieza.jpg',
    alt: 'Paños de lino doblados, un cepillo de madera y un atomizador de vidrio ámbar',
    dbCategories: ['Limpieza'],
    projectCategory: 'Limpieza',
    services: [
      { id: 'mantenimiento', name: 'Limpieza de mantenimiento', desc: 'Pisos, baños, cocina, polvo y camas, con una persona.', desde: 600, unidad: 'por visita de 4 horas' },
      { id: 'profunda', name: 'Limpieza profunda', desc: 'Todo lo anterior más azulejos, vidrios por dentro, muebles por debajo y electrodomésticos por fuera.', desde: 1000, unidad: 'por visita' },
      { id: 'salas', name: 'Lavado de salas y alfombras', desc: 'Lavado y extracción en casa. Se cotiza según tamaño, tela y manchas.' },
      { id: 'postobra', name: 'Limpieza post-obra', desc: 'Retiro de polvo fino, pintura y residuos después de una remodelación.' },
    ],
    scene: { image: '/oficios/sala-limpieza.jpg', alt: 'La sala con el sofá en lino blanco recién lavado', zoom: 1.12, sombra: 0.42 },
    labels: [{ text: 'Limpieza profunda', x: 67, y: 33, side: 'left' }],
    spot: { m: [82, 71], d: [72, 61.9] },
  },
  {
    num: '02',
    slug: 'climas',
    name: 'Climas',
    short: 'Climas',
    title: ['Climas', 'y minisplit'],
    desc: 'Instalación y mantenimiento de minisplit.',
    about: 'Mantenimiento, instalación y reparación de minisplit. El técnico revisa tu equipo y te confirma el precio antes de empezar.',
    pricing: 'Con tarifa o en visita',
    image: '/oficios/clima.jpg',
    alt: 'Un minisplit blanco sobre fondo claro',
    dbCategories: ['Climas/AC', 'Climas', 'Aire acondicionado'],
    projectCategory: 'Climas/AC',
    services: [
      { id: 'mantenimiento', name: 'Mantenimiento de minisplit', desc: 'Lavado de filtros, serpentín y turbina, revisión de drenaje y prueba de enfriamiento.', desde: 800, unidad: 'por equipo' },
      { id: 'instalacion', name: 'Instalación de minisplit', desc: 'Montaje, tubería, conexión y vacío. Se revisa distancia, muro y toma eléctrica.' },
      { id: 'gas', name: 'Carga de gas refrigerante', desc: 'Primero se busca la fuga; después se carga según el tipo de gas y la capacidad.' },
      { id: 'fugas', name: 'Detección y reparación de fugas', desc: 'Prueba de presión y reparación. El precio depende de dónde esté la fuga.' },
    ],
    scene: { image: '/oficios/sala-climas.jpg', alt: 'La sala con un minisplit negro nuevo y las cortinas movidas por el aire', zoom: 1.16, sombra: 0.42 },
    labels: [
      { text: 'Instalación', x: 30, y: 42, side: 'right' },
      { text: 'Mantenimiento', x: 52, y: 62, side: 'right' },
    ],
    spot: { m: [44.2, 19.5], d: [44.5, 19.5] },
  },
  {
    num: '03',
    slug: 'electricidad',
    name: 'Electricidad',
    short: 'Electricidad',
    title: ['Electricidad', 'para tu casa'],
    desc: 'Contactos, tableros e iluminación.',
    about: 'Desde cambiar un contacto hasta revisar el tablero. Lo sencillo tiene tarifa; lo demás se cotiza en una visita.',
    pricing: 'Con tarifa o en visita',
    image: '/oficios/lampara.jpg',
    alt: 'Una lámpara colgante color crema, encendida',
    dbCategories: ['Electricidad', 'Electricista'],
    projectCategory: 'Electricidad',
    services: [
      { id: 'contactos', name: 'Contactos y apagadores', desc: 'Visita y cambio de un contacto o apagador. Cada pieza adicional se suma en el momento.', desde: 500, unidad: 'por visita con un arreglo' },
      { id: 'lamparas', name: 'Lámparas y ventiladores', desc: 'Instalación de una lámpara o ventilador que ya tengas, con salida eléctrica existente.', desde: 600, unidad: 'por pieza' },
      { id: 'tablero', name: 'Revisión de tablero', desc: 'Diagnóstico de pastillas, cargas y tierra física, con recomendaciones por escrito.' },
      { id: 'cortos', name: 'Cortocircuitos y cableado', desc: 'Localización de la falla y reparación o recableado de la zona afectada.' },
    ],
    scene: { image: '/oficios/sala-electricidad.jpg', alt: 'La sala al anochecer con la lámpara de pie y la luz indirecta encendidas', zoom: 1.1, sombra: 0 },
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
    pricing: 'Con tarifa o en visita',
    image: '/oficios/silla.jpg',
    alt: 'Una silla de roble hecha a mano, con respaldo curvo',
    dbCategories: ['Carpintería'],
    projectCategory: 'Carpintería',
    services: [
      { id: 'reparacion', name: 'Reparación de muebles', desc: 'Ajuste de cajones, bisagras, patas o uniones en un mueble, en tu casa.', desde: 800, unidad: 'por mueble' },
      { id: 'puertas', name: 'Puertas', desc: 'Fabricación, cambio o ajuste. Se mide el marco y se elige la madera.' },
      { id: 'closet', name: 'Clóset a medida', desc: 'Diseño, fabricación e instalación según tu espacio, herrajes y acabado.' },
      { id: 'cocina', name: 'Cocina integral', desc: 'Levantamiento de medidas, propuesta de distribución, fabricación y montaje.' },
    ],
    scene: { image: '/oficios/sala-carpinteria.jpg', alt: 'La sala con una silla de nogal hecha a mano', zoom: 1.16, sombra: 0.42 },
    labels: [
      { text: 'Madera sólida', x: 36, y: 20, side: 'right' },
      { text: 'Hecho a medida', x: 59.5, y: 50, side: 'right' },
    ],
    spot: { m: [47.5, 64.5], d: [46.5, 64.5] },
  },
  {
    num: '05',
    slug: 'interiores',
    name: 'Interiores',
    short: 'Interiores',
    title: ['Interiores', 'como nuevos'],
    desc: 'Pintura, tablaroca y pisos.',
    about: 'Pintura, tablaroca y pisos. El profesional visita el espacio, mide y te envía el precio final antes de empezar.',
    pricing: 'Con tarifa o en visita',
    image: '/oficios/interiores.jpg',
    alt: 'Un rodillo, una llana y muestras de piso de madera',
    dbCategories: ['Interiores', 'Pintura', 'Tablaroca', 'Pisos', 'Albañilería', 'Remodelación'],
    projectCategory: 'Interiores',
    services: [
      { id: 'recamara', name: 'Pintura de una recámara', desc: 'Dos manos en muros, con protección de pisos y muebles. Solo mano de obra.', desde: 1500, unidad: 'por recámara' },
      { id: 'pintura', name: 'Pintura de casa completa', desc: 'Se miden los muros, se revisa la humedad y se define tono y acabado.' },
      { id: 'tablaroca', name: 'Tablaroca', desc: 'Muros, plafones y nichos, listos para pintar.' },
      { id: 'pisos', name: 'Pisos', desc: 'Instalación de cerámica, laminado o madera. Se revisa el nivel del firme.' },
    ],
    scene: { image: '/oficios/sala-interiores.jpg', alt: 'La sala con el muro del fondo recién pintado en terracota', zoom: 1.04, sombra: 0 },
    labels: [
      { text: 'Pintura', x: 62, y: 40, side: 'right' },
      { text: 'Pisos', x: 34, y: 60, side: 'right' },
    ],
    spot: { m: [70.5, 30], d: [63.75, 30.4] },
  },
];

/** Servicio con la tarifa más baja del oficio: de ahí sale el "desde" de la portada y de la ficha. */
export function tarifaBase(oficio: Oficio): Servicio & { desde: number } {
  const conTarifa = oficio.services.filter((x): x is Servicio & { desde: number } => x.desde !== undefined);
  return conTarifa.reduce((min, x) => (x.desde < min.desde ? x : min));
}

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
