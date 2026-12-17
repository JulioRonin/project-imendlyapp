# Garantía I mendly — Términos y Alcances
> Borrador de trabajo v1.0 · Para revisión de abogado antes de publicar
> Este documento blinda lo que prometemos: un compromiso real, topado y con condiciones claras.

---

## 1. Qué ES la Garantía I mendly

La Garantía I mendly es un **compromiso comercial propio, limitado y voluntario** que I mendly
asume, sin cobro alguno y con recursos propios, con los Clientes que contratan y pagan servicios
**íntegramente dentro de la plataforma**.

**NO es:** un seguro, una fianza, ni una garantía ilimitada. No convierte a I mendly
en garante general de los trabajos, en empleador de los Proveedores, ni en parte del
contrato de obra entre Cliente y Proveedor. I mendly actúa como intermediario
tecnológico que verifica proveedores y protege los pagos.

## 2. Condiciones para que aplique (todas deben cumplirse)

1. El servicio fue contratado a través de la plataforma (oferta aceptada en la app).
2. **El 100% del pago —incluido el anticipo— se realizó dentro de la plataforma.**
   Pagos en efectivo o por fuera dejan sin efecto la garantía.
3. El Proveedor tenía estatus de Verificado o Certificado al momento del servicio.
4. El reclamo se presentó dentro de la app en un máximo de **15 días naturales**
   posteriores a la entrega del trabajo.
5. El Cliente permite la inspección del trabajo (fotos, visita o videollamada) y
   participa en el proceso de mediación.

## 3. Qué cubre y hasta cuánto

Ante un trabajo con defectos atribuibles al Proveedor, I mendly resolverá,
**a su elección**, con una de estas dos vías:

- **Re-ejecución:** corregir o re-hacer el trabajo con el mismo u otro Proveedor
  certificado, sin costo adicional para el Cliente; o
- **Reembolso:** devolver hasta el monto efectivamente pagado en la plataforma,
  con el tope por proyecto definido en `PLAN.guaranteeCap` (`apps/portal-unified/src/lib/pricing.ts`), hoy $5,000 MXN.

El tope aplica por proyecto, no por reclamo. La vía de resolución la decide I mendly
según el dictamen de mediación.

## 4. Qué NO cubre (exclusiones)

- Trabajos o pagos realizados **fuera de la plataforma**, total o parcialmente.
- Materiales aportados por el Cliente o comprados fuera de la cotización aceptada.
- Daños indirectos o consecuenciales (pérdida de ingresos, daños a terceros,
  perjuicios morales).
- Desgaste normal, mal uso posterior, o modificaciones hechas por terceros
  después de la entrega.
- Diferencias entre una estimación inicial y la cotización final acordada tras
  la visita (la cotización aceptada en la app es la que rige).
- Trabajos sin evidencia de entrega registrada en la plataforma.
- Caso fortuito o fuerza mayor.

## 5. Proceso de reclamo

1. **Reportar en la app** dentro de la ventana de 15 días, con fotos y descripción.
2. El Proveedor tiene **48 horas** para responder con su versión y evidencia.
3. I mendly media y dictamina en un máximo de **72 horas hábiles** tras recibir
   ambas versiones.
4. La resolución (re-ejecución o reembolso topado) se ejecuta y queda registrada.
   La decisión de mediación agota la garantía para ese reclamo.

## 6. Cambios que esto exige en los T&C actuales

Los Términos y Condiciones v1.0 dicen que I mendly "no es garante directo de la
calidad de los trabajos". Con la Garantía, esa cláusula se **sustituye** por:

> "I mendly no es garante general de los trabajos realizados por los Proveedores.
> Sin perjuicio de lo anterior, I mendly ofrece la 'Garantía I mendly', una
> compromiso comercial limitado, sin costo, sujeto a los términos, condiciones, topes y
> exclusiones publicados en [URL], aplicable únicamente a servicios pagados
> íntegramente dentro de la plataforma."

Además, agregar en el contrato del Proveedor: la obligación de cooperar con
reclamos de garantía, y que los costos de re-ejecución por defecto comprobado
son repercutibles al Proveedor responsable (vía retención de pagos futuros o
cobro directo), con derecho de apelación.

## 7. Lenguaje permitido y prohibido (obligatorio para todo el equipo y marketing)

| ✅ Decir siempre | ❌ Nunca decir |
|---|---|
| "Proveedores verificados y certificados" | "100% seguro" / "cero riesgo" |
| "Garantía I mendly de hasta $5,000 MXN" | "Garantizamos que nada saldrá mal" |
| "Tu pago y tu anticipo, protegidos en la plataforma" | "Garantía total" / "sin límites" |
| "Si algo sale mal, respondemos: lo corregimos o te reembolsamos hasta el tope" | "Nos hacemos responsables de todo" |
| "Dentro de la app estás protegido; fuera de ella, el trato es solo entre ustedes" | Cualquier promesa absoluta |

**Razón:** una promesa absoluta incumplida una sola vez = reclamo PROFECO por
publicidad engañosa + crisis de reputación. La garantía topada y clara es
igual de vendedora y es defendible.

## 8. Reserva interna para la garantía (interno, no se publica)

- La garantía NO es un seguro: no se cobra prima ni cargo al Cliente por ella, y la tarifa de servicio
  no la "cubre". Nunca usar las palabras seguro, prima, póliza, cobertura o fondo de garantía en textos públicos.
- I mendly aparta de **sus propios ingresos** una reserva contable equivalente a 1.5 puntos del precio de cada trabajo.
  Es dinero de I mendly, no un fondo de terceros.
- Si la reserva no alcanza, la vía es la corrección del trabajo, que el Proveedor responsable absorbe.
- Meta de siniestralidad: reclamos pagados < 3% del volumen transaccionado.
  Si se supera 2 meses seguidos: revisar topes, exclusiones o proveedores
  reincidentes.
