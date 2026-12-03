import type { WeeklyHours } from '../types';

export const DAY_NAMES = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/** "1935042577" → "(19) 3504-2577"; "19983355257" → "(19) 98335-5257". */
export function formatPhone(digits: string): string {
  const d = digits.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digits;
}

const hhmm = (t: string) => t.replace(/^(\d{2}):00$/, '$1h').replace(/^(\d{2}):(\d{2})$/, '$1h$2');

export function formatIntervals(h: WeeklyHours): string {
  if (!h.intervals.length) return 'Fechado';
  return h.intervals.map((i) => `${hhmm(i.start)} – ${hhmm(i.end)}`).join(' · ');
}

/** Agrupa dias consecutivos com o mesmo horário: "Segunda a Sexta". */
export function groupHours(hours: WeeklyHours[]): { label: string; value: string }[] {
  // Começa na segunda-feira para leitura natural.
  const order = [1, 2, 3, 4, 5, 6, 0];
  const byDay = new Map(hours.map((h) => [h.day, h]));
  const rows: { days: number[]; value: string }[] = [];
  for (const day of order) {
    const h = byDay.get(day);
    if (!h) continue;
    const value = formatIntervals(h);
    const last = rows[rows.length - 1];
    const prevDay = last?.days[last.days.length - 1];
    const consecutive = prevDay !== undefined && order.indexOf(day) === order.indexOf(prevDay) + 1;
    if (last && last.value === value && consecutive) last.days.push(day);
    else rows.push({ days: [day], value });
  }
  return rows.map((r) => {
    const first = DAY_NAMES[r.days[0]!]!;
    const lastName = DAY_NAMES[r.days[r.days.length - 1]!]!;
    const label = r.days.length === 1 ? first : r.days.length === 2 ? `${first} e ${lastName}` : `${first} a ${lastName}`;
    return { label, value: r.value };
  });
}
