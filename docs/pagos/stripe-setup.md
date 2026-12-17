# Cobros con Stripe: cómo funcionan y cómo activarlos

## Cómo se mueve el dinero

I mendly actúa como **comisionista de cobro** del profesional. El cliente le paga al profesional; I mendly cobra en su
nombre con el mandato que el profesional acepta en la sección Pagos.

1. **El cliente paga dentro de la app con tarjeta.** Cada cobro lleva `on_behalf_of`: el comercio registrado ante
   Stripe es el profesional, no I mendly. Por eso el profesional debe terminar su registro en Stripe antes de ofertar.
   - Reserva directa: paga el total al reservar.
   - Proyecto del tablero: paga el anticipo al aceptar la oferta y el saldo al confirmar la entrega.
2. **El dinero queda resguardado en Stripe**, en el saldo de la plataforma, nunca en una cuenta bancaria de I mendly.
3. **El profesional recibe su parte por Stripe Connect** en su cuenta Express:
   - adelanto para materiales al iniciar el trabajo, si la oferta tenía anticipo, con tope por nivel
     ($5,000 Verificado, $10,000 Certificado, $20,000 Élite);
   - el resto 24 h después de que el cliente confirma la entrega: una transferencia desde el saldo y,
     si hubo anticipo retenido por el tope, otra desde el anticipo.

Ofertas con rango y visitas de valoración: aceptar no cobra nada. El profesional envía el precio final
después de visitar (`order_quotes` guarda cada versión). El cliente lo aprueba pagando el anticipo,
pide otro precio o cancela sin costo. Un precio arriba del rango exige justificación.
4. La comisión, su IVA y la tarifa de servicio se quedan en I mendly.

Los números viven en `apps/portal-unified/src/lib/pricing.ts`. Las páginas legales los leen de ahí.

Cada orden guarda su precio, comisión y versión del plan al crearse. Cambiar el plan no altera órdenes existentes.

## Qué hacer en Stripe (una sola vez)

1. Crear la cuenta de Stripe de la empresa en México y activarla con los datos fiscales.
2. **Connect:** activar Connect como plataforma con cuentas **Express** en México. Las cuentas se crean con las
   capacidades `card_payments` y `transfers`.
3. **Depósitos de la plataforma en MANUAL (obligatorio).** En Configuración, Depósitos, cambiar el calendario de la
   cuenta de I mendly a manual. Con depósitos automáticos, Stripe mandaría al banco de I mendly dinero que todavía es
   de los profesionales: eso rompe los pagos y la base legal del esquema. Retira a tu banco solo comisiones y tarifas
   ya ganadas.
4. **Métodos de pago:** activar Tarjetas. SPEI no admite `on_behalf_of` en Stripe, así que no se ofrece. OXXO no
   admite reembolsos, así que tampoco se pide esa capacidad. Reactivarlos es una decisión legal, no técnica.
5. **Webhook:** crear un endpoint con esta URL:

   ```
   https://TU-DOMINIO/api/stripe/webhook
   ```

   Eventos de la cuenta: `payment_intent.succeeded`, `payment_intent.processing`, `payment_intent.payment_failed`,
   `payment_intent.canceled`, `charge.refunded`, `charge.dispute.created`.
   Activar también "escuchar eventos de cuentas conectadas" con `account.updated`.
6. Copiar las llaves y el secreto del webhook a Vercel. Ver `apps/portal-unified/.env.example`.

## Variables en Vercel

| Variable | Dónde se usa |
|---|---|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | navegador (formulario de pago) |
| `STRIPE_SECRET_KEY` | solo servidor |
| `STRIPE_WEBHOOK_SECRET` | solo servidor |
| `SUPABASE_SERVICE_ROLE_KEY` | solo servidor; escribe pagos y estados |
| `CRON_SECRET` | protege la tarea diaria de liberación de pagos |

## Tarea programada

`apps/portal-unified/vercel.json` corre `/api/cron/pagos` una vez al día a las 16:00 UTC (9:00 o 10:00 en Ciudad Juárez, según el horario de verano).
El plan Hobby de Vercel solo permite una ejecución diaria; con Pro se puede subir a cada hora.

Si la carpeta raíz del proyecto en Vercel no es `apps/portal-unified`, mueve `vercel.json` a esa raíz.

## Pruebas antes de producción

Usa las llaves de prueba (`sk_test_…`, `pk_test_…`). Para recibir webhooks en local:

```
stripe listen --forward-to localhost:3006/api/stripe/webhook
```

Tarjeta de prueba: `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.

## Variante más conservadora (pendiente de opinión legal)

Hoy se usan cargos y transferencias separadas: el dinero espera en el saldo de la plataforma en Stripe. La alternativa
es usar cargos con destino y retener en el saldo del propio profesional con depósitos manuales. Con ella I mendly solo
recibe su comisión. Requiere reescribir el ciclo de pagos; hacerlo depende de lo que opine el abogado.

## Pendientes conocidos

- Retenciones de ISR e IVA de plataformas digitales a profesionales personas físicas: pendiente de revisar con el contador antes de producción.
- Reembolsos después de liberar un adelanto: quedan marcados para revisión del equipo, no son automáticos.
