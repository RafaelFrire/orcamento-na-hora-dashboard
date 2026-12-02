import { http, orgPath } from './api'

export type ReportDays = 30 | 90 | 180 | 365

export interface ReportSummary {
  issued: number
  active: number
  wonCount: number
  wonValue: number
  lostCount: number
  lostValue: number
  openCount: number
  openValue: number
  canceledCount: number
  canceledValue: number
  avgTicket: number | null
  closeRate: number | null
  conversionRate: number | null
  unfinishedRate: number | null
  abandonmentRate: number | null
  cancelRate: number | null
  avgDaysToClose: number | null
  medianDaysToClose: number | null
}

export interface BusinessReport {
  days: ReportDays
  from: string
  to: string
  overview: ReportSummary
  previous: { from: string; to: string; overview: ReportSummary }
  /** Valores: variação relativa; taxas: diferença em pontos (0,05 = +5 p.p.). */
  comparison: {
    issued: number | null
    wonCount: number | null
    wonValue: number | null
    avgTicket: number | null
    closeRate: number | null
    abandonmentRate: number | null
  }
  timeline: {
    granularity: 'day' | 'week' | 'month'
    buckets: { key: string; label: string; issued: number; wonCount: number; wonValue: number; lostCount: number; canceledCount: number }[]
  }
  customers: {
    activeCustomers: number
    newCustomers: number
    returningCustomers: number
    returningRate: number | null
    buyers: number
    repeatBuyers: number
    repeatPurchaseRate: number | null
    top5RevenueShare: number | null
    top: { customerId: string; name: string; quotes: number; wonCount: number; wonValue: number; lastQuoteAt: string }[]
  }
  pipeline: {
    count: number
    value: number
    awaitingCount: number
    stalled: { afterDays: number; count: number; value: number }
    aging: { key: string; label: string; count: number; value: number }[]
  }
  cancellations: { category: string; count: number; value: number }[]
  team: { userId: string | null; name: string; issued: number; wonCount: number; wonValue: number; lostCount: number; closeRate: number | null }[]
  topItems: { name: string; quotes: number; quantity: number; revenue: number }[]
}

export const reportsService = {
  business: (days: ReportDays) => http.get<BusinessReport>(orgPath('/reports/business'), { days }),
}
