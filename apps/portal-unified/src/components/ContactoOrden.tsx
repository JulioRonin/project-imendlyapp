import { MessageCircle, Smartphone } from 'lucide-react';

/** El contacto se comparte cuando la orden ya está comprometida: pagada, con anticipo o acordada para pagar al terminar. */
export const contactoAbierto = (o: { status: string; payment_status?: string | null }) =>
  o.status !== 'cancelled' && !!o.payment_status && o.payment_status !== 'pending' && o.payment_status !== 'refunded';

/** WhatsApp y llamada entre cliente y profesional. */
export function ContactoOrden({ order, phone, nombre }: {
  order: { status: string; payment_status?: string | null; display_id?: string };
  phone?: string | null;
  nombre: string;
}) {
  const tel = (phone ?? '').replace(/\D/g, '').slice(-10);
  if (!contactoAbierto(order)) {
    return <p className="text-[13.5px] leading-normal font-medium text-muted">Podrás escribirle y llamarle a {nombre} en cuanto la orden quede confirmada con tu pago o acuerdo.</p>;
  }
  if (tel.length !== 10) {
    return <p className="text-[13.5px] leading-normal font-medium text-muted">{nombre} todavía no registra su teléfono.</p>;
  }
  const texto = encodeURIComponent(`Hola, te escribo por la orden ${order.display_id ?? ''} de I mendly.`);
  return (
    <div className="grid grid-cols-2 gap-3">
      <a href={`https://wa.me/52${tel}?text=${texto}`} target="_blank" rel="noopener noreferrer" className="h-14 rounded-full bg-ink text-white text-[13px] font-bold flex items-center justify-center gap-2.5 v2-press">
        <MessageCircle size={16} /> WhatsApp
      </a>
      <a href={`tel:+52${tel}`} className="h-14 rounded-full bg-cream border border-line text-ink text-[13px] font-semibold flex items-center justify-center gap-2.5 v2-press hover:bg-sand">
        <Smartphone size={16} /> Llamar
      </a>
    </div>
  );
}
