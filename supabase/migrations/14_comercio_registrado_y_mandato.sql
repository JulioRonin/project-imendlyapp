-- ═════════════════════════════════════════════════════════════
-- 14 · Profesional como comercio registrado y mandato de cobro
--
-- 1. Cada cobro con tarjeta se hace con el profesional como comercio
--    registrado ante Stripe (on_behalf_of). Para eso su cuenta debe poder
--    aceptar cobros, no solo recibir transferencias: nueva bandera
--    stripe_charges_enabled, que solo escribe el servidor.
-- 2. El profesional acepta de forma expresa el mandato de cobro (comisión
--    mercantil) antes de configurar sus cobros: nuevo documento
--    'mandato_cobro' en la evidencia de aceptaciones.
--
-- Requiere las migraciones 11 y 12. Idempotente.
-- ═════════════════════════════════════════════════════════════

ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS stripe_charges_enabled BOOLEAN NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.protect_provider_billing()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT public.is_privileged() THEN
    IF NEW.tier                     IS DISTINCT FROM OLD.tier
    OR NEW.stripe_account_id        IS DISTINCT FROM OLD.stripe_account_id
    OR NEW.stripe_details_submitted IS DISTINCT FROM OLD.stripe_details_submitted
    OR NEW.stripe_payouts_enabled   IS DISTINCT FROM OLD.stripe_payouts_enabled
    OR NEW.stripe_charges_enabled   IS DISTINCT FROM OLD.stripe_charges_enabled THEN
      RAISE EXCEPTION 'El nivel y la cuenta de cobro solo los cambia I mendly';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Nuevo documento aceptable: mandato de cobro
ALTER TABLE public.legal_acceptances DROP CONSTRAINT IF EXISTS legal_acceptances_document_check;
ALTER TABLE public.legal_acceptances ADD CONSTRAINT legal_acceptances_document_check
  CHECK (document IN (
    'terminos_clientes',
    'terminos_profesionales',
    'aviso_privacidad',
    'datos_sensibles',
    'consentimiento_referencias',
    'declaracion_veracidad',
    'mandato_cobro'
  ));
