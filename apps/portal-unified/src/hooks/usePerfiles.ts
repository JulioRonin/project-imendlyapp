"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { atiendeOficio, type Oficio, type Servicio } from '@/lib/oficios';
import { marcaDe } from '@/lib/marca';
import { muestraDeOficio } from '@/lib/proveedoresMuestra';

/** Un profesional en la ficha y en la solicitud: registrado o de muestra. */
export interface Perfil {
  id: string;
  name: string;
  lema: string;
  /** Línea bajo el nombre: reseñas si es real, especialidad si es de muestra. */
  nota: string;
  avatar: string | null;
  muestra: boolean;
  /** Lo que ofrece. En un profesional real: sus servicios publicados con su precio, más lo que se cotiza en visita. */
  servicios: Servicio[];
}

const norm = (t: string) => t.trim().toLowerCase();

/** Convierte una fila de `providers` (con users y provider_services) en lo que ve el cliente. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function perfilDe(p: any, oficio: Oficio | undefined): Perfil {
  const { name, logo } = marcaDe(p);
  const rating = Number(p.rating) || 0;
  const reviews = Number(p.reviews_count) || 0;
  const catalogo = oficio?.services ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const propios: Servicio[] = (p.provider_services ?? []).filter((x: any) => x.is_quote || Number(x.price) > 0).map((x: any) => ({
    id: String(x.id),
    name: String(x.name),
    desc: x.description || catalogo.find(c => norm(c.name) === norm(String(x.name)))?.desc || '',
    ...(x.is_quote ? {} : { desde: Number(x.price), unidad: `por ${String(x.unit || 'servicio').toLowerCase()}` }),
  }));
  return {
    id: String(p.id),
    name,
    lema: p.tagline || '',
    nota: reviews > 0 ? `${rating.toFixed(1)} · ${reviews} ${reviews === 1 ? 'reseña' : 'reseñas'}` : p.tagline || 'Nuevo en I mendly',
    avatar: logo,
    muestra: false,
    // Sin servicios publicados se le puede pedir lo del oficio, siempre cotizado
    servicios: propios.length ? propios : catalogo.map(({ id, name: n, desc }) => ({ id, name: n, desc })),
  };
}

/**
 * Servicios del oficio para quien aún no elige profesional. Con profesionales
 * reales, el "desde" es el más bajo de los que lo ofrecen con precio; la
 * tarifa de referencia queda solo donde nadie lo ha publicado todavía.
 */
export function serviciosDelOficio(oficio: Oficio, perfiles: Perfil[] | null): Servicio[] {
  const reales = (perfiles ?? []).filter(p => !p.muestra);
  return oficio.services.map(s => {
    const suyos = reales.flatMap(p => p.servicios.filter(x => norm(x.name) === norm(s.name)));
    if (suyos.length === 0) return s;
    const barato = suyos.filter(x => x.desde !== undefined).sort((a, b) => a.desde! - b.desde!)[0];
    return { ...s, desde: barato?.desde, unidad: barato?.unidad };
  });
}

/** ¿Este profesional ofrece este servicio del catálogo? */
export const ofrece = (p: Perfil, s: Servicio) =>
  p.servicios.some(x => (p.muestra ? x.id === s.id : norm(x.name) === norm(s.name)));

/**
 * Profesionales de un oficio. Mientras no haya ninguno registrado devuelve
 * los de muestra (`vistaPrevia`). `perfiles` es null mientras carga.
 */
export function usePerfiles(oficio: Oficio): { perfiles: Perfil[] | null; vistaPrevia: boolean } {
  const [reales, setReales] = useState<Perfil[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data, error } = await supabase
        .from('providers')
        .select('*, users!inner ( full_name, avatar_url ), provider_services ( * )')
        .eq('is_verified', true)
        .eq('account_status', 'active');
      if (!alive) return;
      if (error) {
        console.error('No se pudieron cargar los profesionales:', error.message);
        setReales([]);
        return;
      }
      setReales((data ?? [])
        .filter(p => atiendeOficio(oficio, p))
        .map(p => ({ p, rating: Number(p.rating) || 0, reviews: Number(p.reviews_count) || 0 }))
        .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
        .map(({ p }) => perfilDe(p, oficio)));
    })();
    return () => { alive = false; };
  }, [oficio]);

  const vistaPrevia = reales !== null && reales.length === 0;
  const perfiles = vistaPrevia
    ? muestraDeOficio(oficio.slug).map(m => ({
        id: m.id, name: m.name, lema: m.lema, nota: m.lema, avatar: null, muestra: true,
        servicios: oficio.services.filter(s => m.servicios.includes(s.id)),
      }))
    : reales;

  return { perfiles, vistaPrevia };
}
