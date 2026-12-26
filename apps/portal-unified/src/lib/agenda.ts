// Días y horas para agendar. Una sola lógica para el perfil del
// profesional y para la solicitud desde la ficha de un oficio.

export interface Horario { day_of_week: number; start_time: string; end_time: string }

/** Horario por defecto cuando el profesional no publicó el suyo (o aún no se elige uno): lunes a sábado, 9 a 18 h. */
export const HORARIO_BASE: Horario[] = [1, 2, 3, 4, 5, 6].map(d => ({ day_of_week: d, start_time: '09:00', end_time: '18:00' }));

/** "2026-12-29" en hora local. */
export const fechaISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Próximos días con servicio, a partir de mañana. */
export function diasDisponibles(horario: Horario[], cuantos = 14): Date[] {
  const activos = new Set(horario.map(h => h.day_of_week));
  const out: Date[] = [];
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  for (let i = 0; i < 60 && out.length < cuantos; i++) {
    d.setDate(d.getDate() + 1);
    if (activos.has(d.getDay())) out.push(new Date(d));
  }
  return out;
}

/** Horas de inicio ("09:00", "10:00"…) para un día. */
export function horasDelDia(horario: Horario[], dia: Date): string[] {
  const h = horario.find(x => x.day_of_week === dia.getDay());
  if (!h) return [];
  const ini = Number(h.start_time.slice(0, 2));
  const fin = Number(h.end_time.slice(0, 2));
  return Array.from({ length: Math.max(0, fin - ini) }, (_, i) => `${String(ini + i).padStart(2, '0')}:00`);
}

/** "14:00" → "2:00 p.m." */
export function hora12(h: string): string {
  const n = Number(h.slice(0, 2));
  return `${n % 12 || 12}:${h.slice(3, 5)} ${n < 12 ? 'a.m.' : 'p.m.'}`;
}

/** Urgencia del tablero según los días que faltan. */
export function urgencia(fecha: Date): 'urgente' | 'esta_semana' | 'este_mes' | 'flexible' {
  const dias = (fecha.getTime() - Date.now()) / 86_400_000;
  return dias <= 2 ? 'urgente' : dias <= 7 ? 'esta_semana' : dias <= 31 ? 'este_mes' : 'flexible';
}

/** "lunes 29 de diciembre, 10:00 a.m." a partir de una fecha guardada. */
export function fechaHora(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}, ${hora12(`${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`)}`;
}
