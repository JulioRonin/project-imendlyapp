-- ═══════════════════════════════════════════════════════════════
-- 16 · Privacidad de datos y solicitudes de clientes
--
--  1. Teléfonos: hasta hoy cualquiera, incluso sin cuenta, podía leer los
--     datos de todos los usuarios. Ahora cada quien ve lo suyo, los
--     profesionales siguen siendo públicos (sin teléfono para quien no
--     tiene sesión) y cliente y profesional se ven entre sí solo cuando
--     comparten una orden.
--  2. CLABE y banco salen de la tabla pública de profesionales a una tabla
--     que solo ven su dueño y administración.
--  3. Un cliente ya no puede publicar su proyecto saltándose la revisión.
--  4. Al aprobar a un profesional se copia el horario que dio en su alta:
--     sin él, nadie podía agendarlo.
--
-- Se puede correr más de una vez. No borra datos: los bancarios se copian
-- antes de limpiarlos de la tabla pública.
-- ═══════════════════════════════════════════════════════════════

-- ── 1. Usuarios ───────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.comparte_orden(p_user UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.orders
    WHERE (client_id = auth.uid() AND provider_id = p_user)
       OR (provider_id = auth.uid() AND client_id = p_user)
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE SET search_path = public;

DROP POLICY IF EXISTS "users_select" ON public.users;
CREATE POLICY "users_select" ON public.users FOR SELECT USING (
  id = auth.uid()
  OR role = 'provider'
  OR public.is_admin()
  OR public.comparte_orden(id)
);

-- Sin sesión solo se leen nombre, foto y rol (nunca el teléfono)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE SELECT ON public.users FROM anon;
    GRANT SELECT (id, role, full_name, avatar_url, created_at) ON public.users TO anon;
  END IF;
END $$;

-- ── 2. Datos bancarios ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.provider_bank_data (
  provider_id UUID PRIMARY KEY REFERENCES public.providers(id) ON DELETE CASCADE,
  clabe_account TEXT,
  bank_name TEXT,
  secondary_clabe TEXT,
  secondary_bank_name TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
ALTER TABLE public.provider_bank_data ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "bank_own_or_admin" ON public.provider_bank_data;
CREATE POLICY "bank_own_or_admin" ON public.provider_bank_data FOR ALL
  USING (provider_id = auth.uid() OR public.is_admin())
  WITH CHECK (provider_id = auth.uid() OR public.is_admin());

INSERT INTO public.provider_bank_data (provider_id, clabe_account, bank_name, secondary_clabe, secondary_bank_name)
SELECT id, clabe_account, bank_name, secondary_clabe, secondary_bank_name
FROM public.providers
WHERE COALESCE(clabe_account, bank_name, secondary_clabe, secondary_bank_name) IS NOT NULL
ON CONFLICT (provider_id) DO NOTHING;

UPDATE public.providers p
SET clabe_account = NULL, bank_name = NULL, secondary_clabe = NULL, secondary_bank_name = NULL
WHERE COALESCE(clabe_account, bank_name, secondary_clabe, secondary_bank_name) IS NOT NULL
  AND EXISTS (SELECT 1 FROM public.provider_bank_data b WHERE b.provider_id = p.id);

-- ── 3. La revisión de proyectos no se puede saltar ────────────
CREATE OR REPLACE FUNCTION public.protect_project_review()
RETURNS TRIGGER AS $$
BEGIN
  IF public.is_privileged() THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.status := 'pending_review';
    NEW.moderation_note := NULL;
    NEW.accepted_offer_id := NULL;
    NEW.order_id := NULL;
    RETURN NEW;
  END IF;

  IF NEW.accepted_offer_id IS DISTINCT FROM OLD.accepted_offer_id
  OR NEW.order_id IS DISTINCT FROM OLD.order_id
  OR NEW.client_id IS DISTINCT FROM OLD.client_id THEN
    RAISE EXCEPTION 'Ese cambio solo lo hace I mendly';
  END IF;
  -- El dueño puede cancelar, o corregir y volver a mandar a revisión
  IF NEW.status IS DISTINCT FROM OLD.status
  AND NOT (NEW.status = 'cancelled' AND OLD.status IN ('pending_review', 'open', 'rejected'))
  AND NOT (NEW.status = 'pending_review' AND OLD.status IN ('rejected', 'open')) THEN
    RAISE EXCEPTION 'El estado del proyecto lo cambia I mendly';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_protect_project_review ON public.projects;
CREATE TRIGGER trg_protect_project_review BEFORE INSERT OR UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.protect_project_review();

-- ── 4. Horario del profesional al aprobarlo ───────────────────
-- availability = { days: ['L','M','X','J','V','S','D'], startTime, endTime }
CREATE OR REPLACE FUNCTION public.copy_availability_on_approval()
RETURNS TRIGGER AS $$
DECLARE
  v_ini TIME;
  v_fin TIME;
BEGIN
  IF NEW.status = 'active' AND OLD.status IS DISTINCT FROM 'active' AND NEW.user_id IS NOT NULL
  AND EXISTS (SELECT 1 FROM public.providers WHERE id = NEW.user_id)
  AND NOT EXISTS (SELECT 1 FROM public.provider_availability WHERE provider_id = NEW.user_id) THEN
    BEGIN
      v_ini := COALESCE(NULLIF(NEW.availability->>'startTime', ''), '09:00')::TIME;
      v_fin := COALESCE(NULLIF(NEW.availability->>'endTime', ''), '18:00')::TIME;
    EXCEPTION WHEN OTHERS THEN
      v_ini := '09:00'; v_fin := '18:00';
    END;
    INSERT INTO public.provider_availability (provider_id, day_of_week, start_time, end_time)
    SELECT NEW.user_id, d.n, v_ini, v_fin
    FROM (VALUES ('D', 0), ('L', 1), ('M', 2), ('X', 3), ('J', 4), ('V', 5), ('S', 6)) AS d(letra, n)
    WHERE CASE
      WHEN jsonb_typeof(NEW.availability->'days') = 'array' AND jsonb_array_length(NEW.availability->'days') > 0
        THEN (NEW.availability->'days') ? d.letra
      ELSE d.n BETWEEN 1 AND 5
    END
    ON CONFLICT (provider_id, day_of_week) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- El nombre va después de trg_activate_…: Postgres los corre por orden
-- alfabético y el profesional debe existir antes de copiar su horario
DROP TRIGGER IF EXISTS trg_copy_availability_on_approval ON public.onboarding_applications;
CREATE TRIGGER trg_copy_availability_on_approval
  AFTER UPDATE OF status ON public.onboarding_applications
  FOR EACH ROW EXECUTE FUNCTION public.copy_availability_on_approval();
