import type { BusinessReport } from '@/services/reports'

/** Dados fictícios exibidos desfocados para quem ainda não tem o plano Business. */
const wave = [8, 12, 9, 15, 18, 14, 21, 25, 19, 27, 31, 28]

export const sampleReport: BusinessReport = {
  days: 90,
  from: '2026-09-01T03:00:00.000Z',
  to: '2026-11-30T03:00:00.000Z',
  overview: {
    issued: 128, active: 118, wonCount: 54, wonValue: 86400, lostCount: 22, lostValue: 31200, openCount: 42, openValue: 58900,
    canceledCount: 10, canceledValue: 9800, avgTicket: 1600, closeRate: 0.71, conversionRate: 0.46, unfinishedRate: 0.54,
    abandonmentRate: 0.22, cancelRate: 0.08, avgDaysToClose: 4.2, medianDaysToClose: 3,
  },
  previous: { from: '', to: '', overview: {} as BusinessReport['overview'] },
  comparison: { issued: 0.12, wonCount: 0.18, wonValue: 0.24, avgTicket: 0.05, closeRate: 0.06, abandonmentRate: -0.03 },
  timeline: {
    granularity: 'week',
    buckets: wave.map((n, i) => ({ key: `w${i}`, label: `${String(i + 1).padStart(2, '0')}/09`, issued: n + 4, wonCount: n / 3, wonValue: n * 380, lostCount: 2, canceledCount: 1 })),
  },
  customers: {
    activeCustomers: 84, newCustomers: 51, returningCustomers: 33, returningRate: 0.39, buyers: 46, repeatBuyers: 17, repeatPurchaseRate: 0.37, top5RevenueShare: 0.34,
    top: ['Construtora Horizonte', 'Padaria Central', 'Maria Silva', 'João Souza', 'Clínica Vida'].map((name, i) => ({
      customerId: `s${i}`, name, quotes: 9 - i, wonCount: 6 - i, wonValue: 14200 - i * 2100, lastQuoteAt: '2026-11-20T12:00:00.000Z',
    })),
  },
  pipeline: {
    count: 42, value: 58900, awaitingCount: 19, stalled: { afterDays: 15, count: 7, value: 12400 },
    aging: [
      { key: '0-7', label: 'Até 7 dias', count: 18, value: 24000 },
      { key: '8-15', label: '8 a 15 dias', count: 11, value: 15200 },
      { key: '16-30', label: '16 a 30 dias', count: 8, value: 11300 },
      { key: '31+', label: 'Mais de 30 dias', count: 5, value: 8400 },
    ],
  },
  cancellations: [
    { category: 'CUSTOMER_REQUEST', count: 5, value: 5200 },
    { category: 'WRONG_QUOTE', count: 3, value: 2900 },
    { category: 'DUPLICATE', count: 2, value: 1700 },
  ],
  team: [
    { userId: 'a', name: 'Ana Souza', issued: 70, wonCount: 32, wonValue: 52000, lostCount: 10, closeRate: 0.76 },
    { userId: 'b', name: 'Carlos Lima', issued: 58, wonCount: 22, wonValue: 34400, lostCount: 12, closeRate: 0.65 },
  ],
  topItems: [
    { name: 'Instalação de Rede', quotes: 30, quantity: 120, revenue: 18000 },
    { name: 'Manutenção preventiva', quotes: 22, quantity: 40, revenue: 12800 },
    { name: 'Mouse USB', quotes: 15, quantity: 60, revenue: 3000 },
  ],
}
