import { handle, requireCaller, HttpError, siteUrl } from '@/lib/server/http';
import { supabaseAdmin } from '@/lib/server/supabaseAdmin';
import { stripe } from '@/lib/server/stripe';

/**
 * El profesional configura su cuenta de cobro. Stripe aloja el registro
 * (identidad, RFC, CLABE): I mendly nunca ve ni guarda los datos bancarios.
 *
 * La cuenta se crea con capacidad de aceptar cobros con tarjeta, no solo de
 * recibir transferencias: así el profesional es el comercio registrado de
 * cada cobro (on_behalf_of) y I mendly actúa como su comisionista de cobro.
 */
export const POST = handle(async (request) => {
  const caller = await requireCaller(request);
  if (caller.role !== 'provider') throw new HttpError(403, 'Solo para profesionales.');
  const db = supabaseAdmin();

  const { data: provider } = await db.from('providers').select('id, stripe_account_id, account_status').eq('id', caller.id).single();
  if (!provider) throw new HttpError(404, 'No encontramos tu perfil de profesional.');
  if (provider.account_status !== 'active') throw new HttpError(409, 'Podrás configurar tus cobros cuando aprobemos tu admisión.');

  // Sin mandato de cobro aceptado no se abre la cuenta: es la base legal para cobrar en su nombre
  const { data: mandate, error: mandateError } = await db.from('legal_acceptances')
    .select('id').eq('user_id', caller.id).eq('document', 'mandato_cobro').limit(1).maybeSingle();
  if (mandateError) throw new Error(`Base de datos: ${mandateError.message}`);
  if (!mandate) throw new HttpError(409, 'Acepta el mandato de cobro para continuar.');

  const base = siteUrl(request);
  let accountId = provider.stripe_account_id as string | null;
  if (!accountId) {
    const { data: user } = await db.from('users').select('email').eq('id', caller.id).single();
    const account = await stripe().accounts.create(
      {
        type: 'express',
        country: 'MX',
        email: user?.email ?? undefined,
        business_type: 'individual',
        // card_payments exige pedir también transfers
        capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
        business_profile: {
          url: `${base}/cliente/providers/${caller.id}`,
          product_description: 'Servicios para el hogar contratados a través de la plataforma I mendly.',
        },
        metadata: { provider_id: caller.id },
      },
      { idempotencyKey: `account-mor-${caller.id}` },
    );
    accountId = account.id;
    const { error } = await db.from('providers').update({ stripe_account_id: accountId }).eq('id', caller.id);
    if (error) throw new Error(`Base de datos: ${error.message}`);
  } else {
    // Cuentas abiertas antes de este cambio solo recibían transferencias
    const account = await stripe().accounts.retrieve(accountId);
    if (!account.capabilities?.card_payments) {
      await stripe().accounts.update(accountId, { capabilities: { card_payments: { requested: true } } });
    }
  }

  const link = await stripe().accountLinks.create({
    account: accountId,
    type: 'account_onboarding',
    refresh_url: `${base}/proveedor/pagos?stripe=reintentar`,
    return_url: `${base}/proveedor/pagos?stripe=listo`,
  });
  return Response.json({ url: link.url });
});
