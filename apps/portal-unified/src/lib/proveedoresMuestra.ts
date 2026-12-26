// ─────────────────────────────────────────────────────────────
// MUESTRA, NO SON PROFESIONALES REGISTRADOS.
//
// Sirven para ver cómo lucirá la ficha de un oficio con varios
// profesionales. Solo se muestran mientras el oficio no tenga ninguno
// real en la base de datos, y siempre con el aviso de vista previa.
// No llevan calificación, reseñas ni insignias: eso solo lo da un
// profesional verdadero. Para retirarlos, deja PROVEEDORES_MUESTRA vacío.
// ─────────────────────────────────────────────────────────────

export interface ProveedorMuestra {
  id: string;
  oficio: string;
  name: string;
  /** Una línea: qué los distingue. */
  lema: string;
  /** Ids de los servicios del oficio que ofrece (src/lib/oficios.ts). */
  servicios: string[];
}

export const PROVEEDORES_MUESTRA: ProveedorMuestra[] = [
  { id: 'casa-clara', oficio: 'limpieza', name: 'Casa Clara', lema: 'Limpieza del hogar', servicios: ['mantenimiento', 'profunda', 'postobra'] },
  { id: 'lino-agua', oficio: 'limpieza', name: 'Lino & Agua', lema: 'Textiles y tapicería', servicios: ['profunda', 'salas'] },
  { id: 'albor', oficio: 'limpieza', name: 'Albor', lema: 'Por visita o semanal', servicios: ['mantenimiento', 'profunda'] },

  { id: 'brisa-norte', oficio: 'climas', name: 'Brisa Norte', lema: 'Minisplit residencial', servicios: ['mantenimiento', 'instalacion', 'gas', 'fugas'] },
  { id: 'nueve-grados', oficio: 'climas', name: 'Nueve Grados', lema: 'Mantenimiento', servicios: ['mantenimiento', 'gas'] },
  { id: 'taller-polar', oficio: 'climas', name: 'Taller Polar', lema: 'Instalación y fugas', servicios: ['instalacion', 'fugas'] },

  { id: 'filamento', oficio: 'electricidad', name: 'Filamento', lema: 'Electricidad e iluminación', servicios: ['contactos', 'lamparas', 'tablero', 'cortos'] },
  { id: 'punto-de-luz', oficio: 'electricidad', name: 'Punto de Luz', lema: 'Iluminación', servicios: ['contactos', 'lamparas'] },
  { id: 'linea-viva', oficio: 'electricidad', name: 'Línea Viva', lema: 'Tableros y fallas', servicios: ['tablero', 'cortos'] },

  { id: 'mono-atelier', oficio: 'carpinteria', name: 'Mono Atelier', lema: 'Piezas a medida', servicios: ['reparacion', 'puertas', 'closet', 'cocina'] },
  { id: 'veta-sur', oficio: 'carpinteria', name: 'Veta Sur', lema: 'Clósets y cocinas', servicios: ['closet', 'cocina'] },
  { id: 'taller-encino', oficio: 'carpinteria', name: 'Taller Encino', lema: 'Restauración', servicios: ['reparacion', 'puertas'] },

  { id: 'home-interiores', oficio: 'interiores', name: 'Home Interiores', lema: 'Remodelación interior', servicios: ['recamara', 'pintura', 'tablaroca', 'pisos'] },
  { id: 'muro-blanco', oficio: 'interiores', name: 'Muro Blanco', lema: 'Pintura', servicios: ['recamara', 'pintura'] },
  { id: 'plano-cero', oficio: 'interiores', name: 'Plano Cero', lema: 'Pisos y tablaroca', servicios: ['tablaroca', 'pisos'] },
];

export const muestraDeOficio = (slug: string) => PROVEEDORES_MUESTRA.filter(p => p.oficio === slug);
