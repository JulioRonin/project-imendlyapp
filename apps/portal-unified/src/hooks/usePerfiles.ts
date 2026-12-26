"use client";

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { atiendeOficio, type Oficio, type Servicio } from '@/lib/oficios';
import { muestraDeOficio } from '@/lib/proveedoresMuestra';

/** Un profesional en la ficha y en la solicitud: registrado o de muestra. */
export interface Perfil {
  id: string;
  name: string;
  /** Línea bajo el nombre: reseñas si es real, especialidad si es de muestra. */
  nota: string;
  avatar: string | null;
  muestra: boolean;
  /** Lo que ofrece. En un profesional real: sus servicios publicados con su precio, más lo que se cotiza en visita. */
  servicios: Servicio[];
}

const norm = (t: string) => t.trim().toLowerCase();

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
        .select('id, category, categories, rating, reviews_count, users!inner ( full_name, avatar_url ), provider_services ( id, name, price, unit )')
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
        .map(({ p, rating, reviews }) => {
          const u = Array.isArray(p.users) ? p.users[0] : p.users;
          const propios: Servicio[] = (p.provider_services ?? []).filter(x => Number(x.price) > 0).map(x => ({
            id: String(x.id),
            name: String(x.name),
            desc: oficio.services.find(c => norm(c.name) === norm(String(x.name)))?.desc ?? '',
            desde: Number(x.price),
            unidad: `por ${String(x.unit || 'servicio').toLowerCase()}`,
          }));
          return {
            id: p.id as string,
            name: u?.full_name || 'Profesional I mendly',
            nota: reviews > 0 ? `${rating.toFixed(1)} · ${reviews} ${reviews === 1 ? 'reseña' : 'reseñas'}` : 'Nuevo en I mendly',
            avatar: u?.avatar_url || null,
            muestra: false,
            servicios: [...propios, ...oficio.services.filter(x => x.desde === undefined && !propios.some(o => norm(o.name) === norm(x.name)))],
          };
        }));
    })();
    return () => { alive = false; };
  }, [oficio]);

  const vistaPrevia = reales !== null && reales.length === 0;
  const perfiles = vistaPrevia
    ? muestraDeOficio(oficio.slug).map(m => ({
        id: m.id, name: m.name, nota: m.lema, avatar: null, muestra: true,
        servicios: oficio.services.filter(s => m.servicios.includes(s.id)),
      }))
    : reales;

  return { perfiles, vistaPrevia };
}
