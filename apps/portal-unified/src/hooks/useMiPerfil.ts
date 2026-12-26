"use client";

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { oficioDeCategoria, type Oficio } from '@/lib/oficios';

export interface ServicioPropio {
  id: string; name: string; price: number; unit: string | null; description?: string | null; is_quote?: boolean | null;
}
export interface FotoTrabajo { id: string; image_url: string; title: string | null }
export interface DiaLaboral { day_of_week: number; start_time: string; end_time: string; is_active: boolean }

export interface MiPerfil {
  id: string;
  nombre: string;          // nombre legal, el de la cuenta
  telefono: string;
  negocio: string;         // nombre comercial
  lema: string;
  logo: string | null;
  acerca: string;
  experiencia: number;
  zonas: string[];
  categoria: string;
  oficio: Oficio | undefined;
  tier: string;
  rating: number;
  reviews: number;
  cobros: boolean;         // puede recibir pagos
  servicios: ServicioPropio[];
  fotos: FotoTrabajo[];
  horario: DiaLaboral[];
}

/** Todo lo que el profesional configura de su perfil, leído de la base. */
export function useMiPerfil() {
  const [perfil, setPerfil] = useState<MiPerfil | null>(null);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);
  const recargar = useCallback(() => setVersion(v => v + 1), []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (alive) setError(true); return; }
      const [p, u, s, f, h] = await Promise.all([
        supabase.from('providers').select('*').eq('id', user.id).single(),
        supabase.from('users').select('full_name, phone, avatar_url').eq('id', user.id).single(),
        supabase.from('provider_services').select('*').eq('provider_id', user.id).order('created_at'),
        supabase.from('provider_portfolio').select('id, image_url, title').eq('provider_id', user.id).order('created_at', { ascending: false }),
        supabase.from('provider_availability').select('day_of_week, start_time, end_time, is_active').eq('provider_id', user.id),
      ]);
      if (!alive) return;
      if (p.error || u.error || s.error || f.error || h.error || !p.data) { setError(true); return; }
      const d = p.data;
      const categoria = d.categories?.[0] || d.category || '';
      setError(false);
      setPerfil({
        id: user.id,
        nombre: u.data?.full_name ?? '',
        telefono: u.data?.phone ?? '',
        negocio: d.business_name ?? '',
        lema: d.tagline ?? '',
        logo: d.logo_url || u.data?.avatar_url || null,
        acerca: d.about ?? '',
        experiencia: Number(d.experience_years) || 0,
        zonas: d.zones ?? [],
        categoria,
        oficio: oficioDeCategoria(categoria) ?? oficioDeCategoria(d.category),
        tier: d.tier ?? 'verificado',
        rating: Number(d.rating) || 0,
        reviews: Number(d.reviews_count) || 0,
        cobros: !!(d.stripe_charges_enabled && d.stripe_payouts_enabled),
        servicios: (s.data ?? []) as ServicioPropio[],
        fotos: (f.data ?? []) as FotoTrabajo[],
        horario: (h.data ?? []) as DiaLaboral[],
      });
    })();
    return () => { alive = false; };
  }, [version]);

  return { perfil, error, recargar };
}

export interface Pendiente { id: string; label: string; href: string; listo: boolean }

/** Lo que falta para recibir clientes, en el orden en que conviene hacerlo. */
export function pendientesDe(p: MiPerfil): Pendiente[] {
  return [
    { id: 'marca', label: 'Pon tu nombre comercial y tu logo', href: '/proveedor/perfil', listo: !!p.negocio && !!p.logo },
    { id: 'acerca', label: 'Cuenta quién eres', href: '/proveedor/perfil#acerca', listo: p.acerca.trim().length >= 40 },
    { id: 'servicios', label: 'Elige tus servicios y precios', href: '/proveedor/servicios', listo: p.servicios.length > 0 },
    { id: 'horario', label: 'Marca tus días y horas', href: '/proveedor/agenda', listo: p.horario.some(h => h.is_active) },
    { id: 'fotos', label: 'Sube al menos 3 fotos de tus trabajos', href: '/proveedor/perfil#fotos', listo: p.fotos.length >= 3 },
    { id: 'cobros', label: 'Activa tus cobros', href: '/proveedor/pagos', listo: p.cobros },
  ];
}
