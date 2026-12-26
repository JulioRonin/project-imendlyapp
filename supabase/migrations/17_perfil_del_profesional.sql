-- ═══════════════════════════════════════════════════════════════
-- 17 · Perfil del profesional
--
--  1. Marca propia: nombre comercial, frase y logo, aparte del nombre legal.
--  2. Servicios con descripción, y servicios que se cotizan en visita.
--  3. Lugar para las fotos de trabajos (bucket "portfolio").
--  4. Un profesional edita su perfil, pero no se admite a sí mismo: oficio,
--     certificación, estado, insignia, nivel y calificación solo los
--     cambia I mendly. También al crear la fila, que antes no se revisaba.
--
-- Se puede correr más de una vez. No borra datos.
-- ═══════════════════════════════════════════════════════════════

ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS business_name TEXT,
  ADD COLUMN IF NOT EXISTS tagline TEXT,
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

ALTER TABLE public.provider_services
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS is_quote BOOLEAN NOT NULL DEFAULT false;

DO $$ BEGIN
  ALTER TABLE public.providers ADD CONSTRAINT providers_brand_length CHECK (
    char_length(COALESCE(business_name, '')) <= 60 AND char_length(COALESCE(tagline, '')) <= 60
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('portfolio', 'portfolio', true, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO NOTHING;
DROP POLICY IF EXISTS "Public read portfolio" ON storage.objects;
CREATE POLICY "Public read portfolio" ON storage.objects FOR SELECT USING (bucket_id = 'portfolio');

CREATE OR REPLACE FUNCTION public.protect_provider_fields()
RETURNS TRIGGER AS $$
BEGIN
  IF public.is_privileged() THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    -- Quien crea su propia fila siempre empieza sin admitir
    NEW.is_verified := FALSE;
    NEW.account_status := 'pending';
    NEW.rating := 0;
    NEW.reviews_count := 0;
    NEW.is_top := FALSE;
    NEW.tier := 'verificado';
    NEW.stripe_account_id := NULL;
    NEW.stripe_details_submitted := FALSE;
    NEW.stripe_payouts_enabled := FALSE;
    NEW.stripe_charges_enabled := FALSE;
    RETURN NEW;
  END IF;

  IF NEW.is_verified     IS DISTINCT FROM OLD.is_verified
  OR NEW.account_status  IS DISTINCT FROM OLD.account_status
  OR NEW.rating          IS DISTINCT FROM OLD.rating
  OR NEW.reviews_count   IS DISTINCT FROM OLD.reviews_count
  OR NEW.is_top          IS DISTINCT FROM OLD.is_top
  OR NEW.category        IS DISTINCT FROM OLD.category
  OR NEW.categories      IS DISTINCT FROM OLD.categories THEN
    RAISE EXCEPTION 'Solo el equipo I mendly puede cambiar oficio, certificación, estado o métricas';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trg_protect_provider_fields ON public.providers;
CREATE TRIGGER trg_protect_provider_fields BEFORE INSERT OR UPDATE ON public.providers
  FOR EACH ROW EXECUTE FUNCTION public.protect_provider_fields();
