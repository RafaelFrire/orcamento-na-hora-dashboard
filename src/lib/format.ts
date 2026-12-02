const TZ = 'America/Sao_Paulo'

export const toNumber = (v: number | string | null | undefined) => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export const formatCurrency = (v: number | string) =>
  toNumber(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** Aceita "2026-11-18" ou um timestamp ISO; exibe dd/MM/aaaa (fuso de São Paulo). */
export const formatDate = (iso: string) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-')
    return `${d}/${m}/${y}`
  }
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: TZ })
}

/** Número sequencial do orçamento: 12 -> "ORC-0012". */
export const formatQuoteNumber = (n: number) => `ORC-${String(n).padStart(4, '0')}`

/** "1.500" -> "1,5"; "2.000" -> "2". */
export const formatQuantity = (q: string | number) =>
  String(toNumber(q)).replace('.', ',')

/** Subtotal da linha, arredondado a 2 casas como o servidor. */
export const lineTotal = (quantity: number, unitPrice: number) =>
  Math.round((quantity * unitPrice + Number.EPSILON) * 100) / 100

export const unitLabels: Record<string, string> = {
  UN: 'un', KG: 'kg', G: 'g', L: 'L', ML: 'mL', M: 'm', CM: 'cm', M2: 'm²', M3: 'm³',
  HR: 'hora', MIN: 'min', DAY: 'dia', PC: 'peça', KT: 'kit', CX: 'caixa', PT: 'pacote',
  RO: 'rolo', FD: 'fardo', OUTRO: 'outro',
}
export const unitCodes = Object.keys(unitLabels)
export const unitLabel = (code: string) => unitLabels[code] ?? code.toLowerCase()

/** Esconde os dígitos, deixando só os últimos `keep` para identificação. Mantém a pontuação ("+55 11 4000-0000" -> "+•• •• ••••-0000"). */
export function maskDigits(value: string | null | undefined, keep = 4): string {
  if (!value) return '—'
  let seen = 0
  const total = (value.match(/\d/g) ?? []).length
  return value.replace(/\d/g, (d) => (++seen > total - keep ? d : '•'))
}

/** Mês (0-11) e ano de um ISO no fuso de São Paulo, como "2026-11". */
export const monthKey = (iso: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' }).format(new Date(iso))
  return parts.slice(0, 7)
}

/** Iniciais para avatares: "Rafael Sousa" -> "RS". */
export const initials = (name?: string | null) =>
  (name ?? '')
    .split(/s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?'

/** Hora (HH:mm) se for hoje; senão dd/MM. */
export const formatMessageTime = (iso: string) => {
  const d = new Date(iso)
  const day = (x: Date) => x.toLocaleDateString('pt-BR', { timeZone: TZ })
  return day(d) === day(new Date())
    ? d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })
    : day(d).slice(0, 5)
}

/** "49,9" ou "49.90" -> "49.90" (formato decimal exigido pela API); null se inválido. */
export function toPriceString(raw: string) {
  const n = Number(raw.replace(',', '.'))
  return Number.isFinite(n) && n >= 0 ? n.toFixed(2) : null
}

/** Máscara progressiva de CPF (000.000.000-00) ou CNPJ (00.000.000/0000-00), conforme os dígitos digitados. */
export function maskDocument(raw: string) {
  const d = raw.replace(/\D/g, '').slice(0, 14)
  if (d.length <= 11) {
    return d
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/^(\d{3})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3-$4')
  }
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})(\d)/, '$1.$2.$3/$4')
    .replace(/^(\d{2})\.(\d{3})\.(\d{3})\/(\d{4})(\d)/, '$1.$2.$3/$4-$5')
}

/** Máscara progressiva de telefone brasileiro: (00) 0000-0000 ou (00) 00000-0000. Ignora o +55 inicial. */
export function maskPhone(raw: string) {
  let d = raw.replace(/\D/g, '')
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2)
  d = d.slice(0, 11)
  if (d.length === 0) return ''
  if (d.length <= 2) return `(${d}`
  if (d.length <= 6) return d.replace(/^(\d{2})(\d+)/, '($1) $2')
  if (d.length <= 10) return d.replace(/^(\d{2})(\d{4})(\d+)/, '($1) $2-$3')
  return d.replace(/^(\d{2})(\d{5})(\d+)/, '($1) $2-$3')
}
