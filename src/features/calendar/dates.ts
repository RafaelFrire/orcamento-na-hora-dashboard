// Datas do calendário trabalham com chaves "AAAA-MM-DD" no fuso de São Paulo
// (sem horário de verão desde 2019: offset fixo de -03:00).
const TZ = 'America/Sao_Paulo'
const OFFSET = '-03:00'

export type CalendarView = 'day' | 'week' | 'month'

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
const timeFmt = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })

const parse = (key: string) => new Date(`${key}T12:00:00Z`)
const toKey = (d: Date) => d.toISOString().slice(0, 10)

/** Dia (AAAA-MM-DD) de um instante ISO, no fuso de São Paulo. */
export const dayKey = (iso: string) => dayFmt.format(new Date(iso))

export const todayKey = () => dayKey(new Date().toISOString())

/** "09:30" no fuso de São Paulo. */
export const timeLabel = (iso: string) => timeFmt.format(new Date(iso))

export function addDays(key: string, n: number) {
  const d = parse(key)
  d.setUTCDate(d.getUTCDate() + n)
  return toKey(d)
}

export function addMonths(key: string, n: number) {
  const d = parse(key)
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  return toKey(d)
}

/** Domingo da semana do dia. */
export const startOfWeek = (key: string) => addDays(key, -parse(key).getUTCDay())

export const startOfMonth = (key: string) => `${key.slice(0, 7)}-01`

/** Primeiro dia exibido e quantidade de dias de cada visão. */
export function visibleDays(view: CalendarView, anchor: string): string[] {
  if (view === 'day') return [anchor]
  if (view === 'week') {
    const start = startOfWeek(anchor)
    return Array.from({ length: 7 }, (_, i) => addDays(start, i))
  }
  const first = startOfMonth(anchor)
  const start = startOfWeek(first)
  const last = addDays(addMonths(first, 1), -1)
  const weeks = Math.ceil((parse(last).getTime() - parse(start).getTime()) / 86_400_000 / 7 + 1 / 7)
  return Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i))
}

/** Janela [from, to) em ISO, no formato que a API espera. */
export function rangeFor(view: CalendarView, anchor: string) {
  const days = visibleDays(view, anchor)
  return { from: `${days[0]}T00:00:00${OFFSET}`, to: `${addDays(days[days.length - 1], 1)}T00:00:00${OFFSET}` }
}

/** Avança/volta uma unidade da visão (dia, semana ou mês). */
export function shift(view: CalendarView, anchor: string, dir: 1 | -1) {
  if (view === 'day') return addDays(anchor, dir)
  if (view === 'week') return addDays(anchor, 7 * dir)
  return addMonths(anchor, dir)
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const fmt = (key: string, opts: Intl.DateTimeFormatOptions) => cap(new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opts }).format(parse(key)))

export const weekdayShort = (key: string) => fmt(key, { weekday: 'short' }).replace('.', '')
export const dayNumber = (key: string) => Number(key.slice(8, 10))

/** Título do período: "Novembro de 2026", "23 – 29 de nov. de 2026" ou "Sábado, 28 de novembro". */
export function periodTitle(view: CalendarView, anchor: string) {
  if (view === 'month') return fmt(anchor, { month: 'long', year: 'numeric' })
  if (view === 'day') return fmt(anchor, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const days = visibleDays('week', anchor)
  const first = days[0]
  const last = days[6]
  const sameMonth = first.slice(0, 7) === last.slice(0, 7)
  const head = sameMonth ? String(dayNumber(first)) : fmt(first, { day: 'numeric', month: 'short' }).replace('.', '')
  return `${head} – ${fmt(last, { day: 'numeric', month: 'short', year: 'numeric' }).replace(/\./g, '')}`
}

/** Valor de <input type="datetime-local"> ("2026-11-30T09:00") -> ISO com fuso de São Paulo. */
export const localInputToIso = (value: string) => `${value}:00${OFFSET}`

/** Janela [from, to) a partir de um dia, com `days` dias de duração (ex.: hoje, ou os próximos 7 dias). */
export function windowFrom(startKey: string, days: number) {
  return { from: `${startKey}T00:00:00${OFFSET}`, to: `${addDays(startKey, days)}T00:00:00${OFFSET}` }
}

/** "Hoje", "Amanhã" ou "Sáb., 28/11". */
export function relativeDayLabel(key: string, today: string) {
  if (key === today) return 'Hoje'
  if (key === addDays(today, 1)) return 'Amanhã'
  return `${weekdayShort(key)}, ${key.slice(8, 10)}/${key.slice(5, 7)}`
}
