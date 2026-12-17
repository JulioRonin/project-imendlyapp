// BORRADOR DE TRABAJO — pendiente de revisión por abogado antes del lanzamiento.
// Punto a revisar con el abogado: reforma a la Ley Federal del Trabajo sobre
// personas trabajadoras de plataformas digitales (dic. 2024) y su aplicación
// a servicios del hogar presenciales.
// Al cambiar el contenido, sube LEGAL_VERSION en src/lib/legal.ts.

import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDoc, Section, Callout } from '@/components/legal/LegalDoc';
import { PLAN, TIER_LABEL, formatMxn, pct, type ProviderTier } from '@/lib/pricing';
import { COMPANY, LEGAL_LINKS } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Términos y condiciones para profesionales · I mendly',
  description: 'Reglas para ofrecer servicios del hogar a través de I mendly.',
};

export default function TerminosProfesionalesPage() {
  return (
    <LegalDoc
      current={LEGAL_LINKS.profesionales}
      eyebrow="Para profesionales"
      title="Términos y condiciones para profesionales"
      intro={
        <>
          <p>
            Estos términos regulan la relación entre {COMPANY.legalName} (“I mendly”) y las personas que ofrecen sus servicios
            del hogar a través de la plataforma (“Profesional” o “tú”), desde la solicitud de registro hasta la baja.
          </p>
          <p>
            Los aceptas marcando la casilla al crear tu cuenta de profesional, junto con el{' '}
            <Link href={LEGAL_LINKS.privacidad}>Aviso de privacidad</Link> y el consentimiento expreso para tus datos sensibles.
          </p>
        </>
      }
    >
      <Section n={1} title="Naturaleza de la relación">
        <p>
          La relación es <strong>mercantil</strong>. Eres un profesional independiente con tu propio negocio: decides qué
          trabajos tomar, tus horarios, tus zonas, tus precios y cómo ejecutas cada trabajo, con tus herramientas y, si
          quieres, con ayudantes bajo tu responsabilidad.
        </p>
        <p>
          I mendly <strong>no te asigna trabajos</strong>, no te fija jornadas ni metas, no te exige exclusividad y no dirige ni
          supervisa la ejecución de tu trabajo. Puedes rechazar cualquier solicitud sin consecuencia y ofrecer tus servicios por
          otros medios. I mendly te da acceso a la plataforma, a clientes y a la gestión de cobro a cambio de una comisión por
          trabajo realizado.
        </p>
        <p>
          Eres responsable de cumplir tus obligaciones fiscales y de seguridad social como persona independiente. I mendly
          retendrá y enterará los impuestos que la ley le obligue a retener como plataforma digital y te entregará los
          comprobantes correspondientes.
        </p>
      </Section>

      <Section n={2} title="Admisión a la plataforma">
        <ul>
          <li>Ser mayor de 18 años y contar con identificación oficial vigente.</li>
          <li>
            Entregar: CURP, INE por ambos lados, selfie con tu INE, foto de perfil, constancia de antecedentes no penales con
            vigencia máxima de 3 meses, comprobante de domicilio, al menos 3 fotos de trabajos propios y dos referencias de
            clientes que hayan aceptado ser contactadas.
          </li>
          <li>
            Aprobar la evaluación de admisión con al menos 80% y la entrevista con nuestro equipo. La evaluación comprueba, antes
            de admitirte, conocimientos mínimos de tu oficio, seguridad y las reglas de la plataforma.
          </li>
        </ul>
        <p>
          En tus primeros 3 trabajos pedimos al cliente una encuesta de satisfacción más detallada. I mendly no está presente ni
          interviene durante el trabajo. Los materiales de orientación sobre la app y sobre buenas prácticas de servicio son de
          consulta voluntaria.
        </p>
        <p>
          <strong>Declaras bajo protesta de decir verdad</strong> que la información y los documentos que entregas son
          auténticos. Un dato falso es motivo de rechazo o baja inmediata, sin perjuicio de las acciones legales que
          procedan. I mendly puede aprobar o rechazar solicitudes según sus criterios de admisión.
        </p>
      </Section>

      <Section n={3} title="Niveles y comisiones">
        <p>Tu comisión baja conforme crece tu reputación en la plataforma:</p>
        <ul>
          {(Object.keys(TIER_LABEL) as ProviderTier[]).map(t => (
            <li key={t}><strong>{TIER_LABEL[t]}:</strong> {pct(PLAN.commission[t])} del precio del trabajo, más IVA.</li>
          ))}
        </ul>
        <p>
          La comisión tiene un <strong>tope de {formatMxn(PLAN.commissionCap)} por orden</strong>, más IVA. Al cliente se le cobra
          aparte una tarifa de servicio que no sale de tu precio. Antes de enviar cada oferta verás cuánto
          recibirás después de comisión. El nivel se determina con datos objetivos: calificaciones de tus clientes, trabajos
          completados y quejas procedentes. Los criterios se publican en tu portal. Cualquier cambio en
          comisiones te lo avisaremos con al menos 15 días naturales de anticipación y no aplicará a trabajos ya aceptados.
        </p>
      </Section>

      <Section n={4} title="Cobro de tus trabajos">
        <ul>
          <li>
            <strong>Mandato de cobro.</strong> El cliente te paga a ti. Al configurar tus cobros otorgas a I mendly una comisión
            mercantil para cobrar en tu nombre y por tu cuenta el precio de tus servicios, a través de Stripe, y para retener y
            liberar ese pago conforme a estos términos. El pago que el cliente hace en la app lo libera frente a ti por ese monto.
          </li>
          <li>
            <strong>Tú eres el comercio registrado.</strong> Antes de ofrecer tus servicios debes registrar una cuenta de cobro
            con Stripe, el procesador de pagos. En cada cobro con tarjeta el comercio eres tú. Stripe valida tu identidad y tu
            CLABE; I mendly no ve ni guarda tus datos bancarios.
          </li>
          <li>
            El precio cobrado es tuyo desde que el cliente paga, menos la comisión de I mendly, y queda sujeto a las condiciones
            de liberación de esta sección. El dinero retenido no es un saldo ni una cuenta: no puedes transferirlo ni disponer de
            él antes de que se libere.
          </li>
          <li>El cliente paga dentro de la app. Cuando el trabajo lo requiere, se cobra un anticipo al aceptar tu oferta.</li>
          <li>
            Si pediste anticipo, al <strong>iniciar el trabajo</strong> te adelantamos esa parte del precio para materiales, con un
            tope por nivel:{' '}
            {(Object.keys(TIER_LABEL) as ProviderTier[]).map((t, i) => `${i ? ', ' : ''}${TIER_LABEL[t]} ${formatMxn(PLAN.advanceCap[t])}`).join('')}.
            Lo que exceda el tope se te paga junto con el resto.
          </li>
          <li>
            En ofertas con rango o visitas de valoración, envías el precio final desde la app después de visitar. Si supera el
            máximo del rango, debes justificarlo. El trabajo inicia cuando el cliente lo aprueba. Acordar un precio por fuera de
            la app se considera desvío de clientes.
          </li>
          <li>
            El resto, menos la comisión de tu nivel con su IVA, se te envía <strong>{PLAN.holdHours} horas después de que el
            cliente confirme la entrega</strong>. Si el cliente ya pagó todo y no responde, la entrega se confirma sola{' '}
            {PLAN.autoConfirmHours} horas después de que la marques como terminada.
          </li>
          <li>Stripe deposita en tu banco según el calendario de depósitos de tu cuenta.</li>
          <li>Si hay un reclamo abierto, el monto en disputa se retiene hasta que se resuelva la mediación.</li>
        </ul>
      </Section>

      <Section n={5} title="Prohibición de desviar clientes">
        <p>
          Los clientes que conoces por I mendly deben contratarte y pagarte dentro de la plataforma durante 12 meses desde el
          primer contacto. Ofrecer o aceptar pagos por fuera, compartir tus datos de contacto para evitar la comisión o pedir al
          cliente que cancele para contratarte directamente es un incumplimiento grave de estos términos y puede llevar a la baja
          definitiva.
        </p>
      </Section>

      <Section n={6} title="Calidad del servicio y quejas">
        <p>
          I mendly no supervisa cómo haces tu trabajo. La calidad se conoce por la opinión de tus clientes y por las quejas que
          presenten:
        </p>
        <ul>
          <li>Después de cada trabajo el cliente te califica y puede responder una encuesta de satisfacción.</li>
          <li>
            Si un cliente presenta una queja, te la notificamos con su evidencia. Tienes 48 horas para dar tu versión y I mendly
            media entre ambos.
          </li>
        </ul>
        <p>Son incumplimientos de estos términos, entre otros:</p>
        <ul>
          <li>no presentarte a una cita que acordaste con el cliente, o llegar más de 30 minutos tarde sin avisarle;</li>
          <li>defectos en el trabajo comprobados en la mediación;</li>
          <li>trato irrespetuoso, cobros no acordados o desvío de clientes.</li>
        </ul>
        <p>
          Según su gravedad y reincidencia, un incumplimiento puede cambiar tu nivel, pausar tu perfil o terminar este contrato.
          Siempre se te notifica con su evidencia y tienes 5 días hábiles para pedir una revisión.
        </p>
      </Section>

      <Section n={7} title="Garantía y responsabilidad por tu trabajo">
        <p>
          Eres responsable de la calidad y la seguridad de tus trabajos. Te obligas a cooperar con los reclamos de la{' '}
          <Link href={LEGAL_LINKS.garantia}>Garantía I mendly</Link>: responder en 48 horas con tu versión y evidencia y, en
          su caso, corregir el trabajo.
        </p>
        <p>
          Si la mediación determina un defecto atribuible a ti, el costo de corregirlo o el reembolso pagado al cliente{' '}
          <strong>puede descontarse de tus pagos futuros</strong> o cobrarse directamente, con derecho de apelación.
        </p>
      </Section>

      <Section n={8} title="Uso de tus datos y tu perfil">
        <p>
          Tu nombre, foto de perfil, especialidad, zonas, portafolio y calificaciones forman tu perfil público dentro de la
          app. Tus documentos de identidad, CURP, antecedentes y comprobante de domicilio son privados: solo los ve el equipo de
          verificación. El detalle está en el <Link href={`${LEGAL_LINKS.privacidad}#datos-sensibles`}>Aviso de privacidad</Link>.
        </p>
        <p>
          Los datos del cliente que recibes al aceptar un trabajo solo puedes usarlos para ese trabajo. No puedes guardarlos
          para otros fines, compartirlos ni usarlos para contactarlo con fines comerciales fuera de la app.
        </p>
      </Section>

      <Section n={9} title="Baja de la plataforma">
        <p>
          Puedes darte de baja en cualquier momento escribiendo a{' '}
          <a href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>, después de terminar o cancelar los trabajos
          que tengas aceptados. Recibirás los pagos pendientes que te correspondan, menos los montos retenidos por reclamos
          abiertos.
        </p>
      </Section>

      <Section n={10} title="Cambios, ley aplicable y jurisdicción">
        <p>
          Te avisaremos de cambios a estos términos con al menos 15 días naturales de anticipación. Si no estás de acuerdo,
          puedes darte de baja antes de que entren en vigor. Estos términos se rigen por las leyes federales de los Estados
          Unidos Mexicanos y, en lo aplicable, por las del Estado de Chihuahua; las partes se someten a los tribunales de{' '}
          {COMPANY.city}.
        </p>
      </Section>

      <Callout>
        ¿Dudas sobre tu certificación o tus pagos? Escríbenos a{' '}
        <a className="underline" href={`mailto:${COMPANY.supportEmail}`}>{COMPANY.supportEmail}</a>.
      </Callout>
    </LegalDoc>
  );
}
