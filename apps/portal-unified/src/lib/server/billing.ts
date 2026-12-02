import 'server-only';
import { HttpError } from './stripe';
import { supabaseAdmin } from './supabaseAdmin';

/** ¿Están configurados los cobros en este despliegue? Sin llave de Stripe la app corre en modo demostración. */
export const billingActive = () => !!process.env.STRIPE_SECRET_KEY;

/**
 * El profesional debe ser el comercio registrado ante Stripe ANTES de que el
 * cliente pague: su cuenta tiene que poder aceptar cobros y recibir depósitos.
 * Devuelve el id de su cuenta conectada o lanza un error legible.
 */
export async function providerAccountOrThrow(providerId: string, audience: 'client' | 'provider' = 'client'): Promise<string> {
  const { data, error } = await supabaseAdmin().from('providers')
    .select('stripe_account_id, stripe_charges_enabled, stripe_payouts_enabled').eq('id', providerId).maybeSingle();
  if (error) throw new Error(`Base de datos: ${error.message}`);
  if (data?.stripe_account_id && data.stripe_charges_enabled && data.stripe_payouts_enabled) return data.stripe_account_id;
  throw new HttpError(409, audience === 'provider'
    ? 'Termina de configurar tus cobros en la sección Pagos para poder recibir pagos de clientes.'
    : 'Este profesional todavía no activa sus cobros en la plataforma. Ya le avisamos; mientras tanto puedes elegir a otro.');
}
