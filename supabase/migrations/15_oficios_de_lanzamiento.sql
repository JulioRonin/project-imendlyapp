-- ═══════════════════════════════════════════════════════════════
-- 15 · Oficios de lanzamiento
--
-- El alta de profesionales ofrece ahora cinco oficios: limpieza, climas,
-- electricidad, carpintería e interiores. "Interiores" es nuevo (código
-- 'inte') y agrupa pintura, tablaroca y pisos.
--
-- Esta migración solo actualiza la función que, al aprobar una solicitud,
-- traduce el código de especialidad a providers.category. No modifica
-- datos: los códigos anteriores (plom, pint, alba, fumi) siguen
-- funcionando para las solicitudes que ya existen.
--
-- Se puede correr más de una vez.
-- ═══════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.activate_provider_on_approval()
RETURNS TRIGGER AS $$
DECLARE
  v_category TEXT;
BEGIN
  IF NEW.status = 'active' AND OLD.status IS DISTINCT FROM 'active' AND NEW.user_id IS NOT NULL THEN
    v_category := CASE NEW.main_specialty
      -- Oficios de lanzamiento (mismo mapeo que src/lib/oficios.ts)
      WHEN 'limp' THEN 'Limpieza'
      WHEN 'clim' THEN 'Climas/AC'
      WHEN 'elec' THEN 'Electricidad'
      WHEN 'carp' THEN 'Carpintería'
      WHEN 'inte' THEN 'Interiores'
      -- Códigos de solicitudes anteriores
      WHEN 'plom' THEN 'Plomería'
      WHEN 'pint' THEN 'Pintura'
      WHEN 'alba' THEN 'Albañilería'
      WHEN 'fumi' THEN 'Fumigación'
      WHEN 'otro' THEN COALESCE(NULLIF(NEW.other_specialty_name, ''), 'Otro')
      ELSE COALESCE(NEW.main_specialty, 'General')
    END;

    INSERT INTO public.providers (id, category) VALUES (NEW.user_id, v_category)
    ON CONFLICT (id) DO NOTHING;

    UPDATE public.providers SET
      account_status = 'active',
      is_verified    = TRUE,
      category       = v_category,
      categories     = ARRAY[v_category],
      zones          = COALESCE(NEW.zones, zones)
    WHERE id = NEW.user_id;
  END IF;

  -- Si una solicitud aprobada se revierte, el profesional deja de estar visible
  IF OLD.status = 'active' AND NEW.status IS DISTINCT FROM 'active' AND NEW.user_id IS NOT NULL THEN
    UPDATE public.providers SET account_status = 'pending', is_verified = FALSE
    WHERE id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
