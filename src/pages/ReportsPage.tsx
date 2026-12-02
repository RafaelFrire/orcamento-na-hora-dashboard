import { Ban, BarChart3, Repeat, Target, TrendingDown, TrendingUp, Undo2, Users, Wallet } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { HorizontalBars } from '@/components/shared/Charts'
import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorNotice } from '@/components/shared/Pager'
import { TableSkeleton } from '@/components/shared/States'
import { Card } from '@/components/ui/card'
import { TBody, TD, TH, THead, TR, Table } from '@/components/ui/table'
import { cancelCategoryLabels, formatPercent } from '@/features/quotes/labels'
import { useApi } from '@/hooks/useApi'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { LockedPreview } from '@/features/reports/LockedPreview'
import { sampleReport } from '@/features/reports/sample'
import { planService } from '@/services/plan'
import { reportsService, type BusinessReport, type ReportDays } from '@/services/reports'
import type { QuoteCancelCategory } from '@/types'

const RANGES: { value: ReportDays; label: string }[] = [
  { value: 30, label: '30 dias' },
  { value: 90, label: '90 dias' },
  { value: 180, label: '6 meses' },
  { value: 365, label: '12 meses' },
]

/** Variação: `kind` "relative" = % sobre o período anterior; "points" = pontos percentuais. */
function Delta({ value, kind, goodWhen = 'up' }: { value: number | null | undefined; kind: 'relative' | 'points'; goodWhen?: 'up' | 'down' }) {
  if (value === null || value === undefined) return <span className="text-muted-foreground text-xs">sem comparação</span>
  const pct = Math.round(value * 100)
  if (pct === 0) return <span className="text-muted-foreground text-xs">igual ao período anterior</span>
  const up = pct > 0
  const good = (goodWhen === 'up') === up
  const Icon = up ? TrendingUp : TrendingDown
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-medium', good ? 'text-success' : 'text-destructive')}>
      <Icon className="size-3.5" />
      {up ? '+' : ''}
      {pct}
      {kind === 'points' ? ' p.p.' : '%'} <span className="text-muted-foreground font-normal">vs. período anterior</span>
    </span>
  )
}

function Kpi({ icon: Icon, label, value, children }: { icon: typeof Wallet; label: string; value: string; children?: ReactNode }) {
  return (
    <Card className="gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-sm">{label}</span>
        <span className="bg-accent text-primary flex size-9 items-center justify-center rounded-lg">
          <Icon className="size-4.5" />
        </span>
      </div>
      <p className="text-3xl font-semibold tracking-tight">{value}</p>
      <div className="text-muted-foreground min-h-4 text-xs">{children}</div>
    </Card>
  )
}

function Rate({ label, value, hint }: { label: string; value: number | null; hint: string }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{formatPercent(value)}</p>
      <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
    </div>
  )
}

function Section({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <Card className={cn('p-6', className)}>
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="text-muted-foreground mb-4 text-sm">{description}</p>}
      <div className={description ? '' : 'mt-4'}>{children}</div>
    </Card>
  )
}

/** Barras do valor fechado por período, com a quantidade de orçamentos emitidos no tooltip nativo. */
function WonTimeline({ buckets }: { buckets: BusinessReport['timeline']['buckets'] }) {
  const max = Math.max(1, ...buckets.map((b) => b.wonValue))
  const step = Math.ceil(buckets.length / 8)
  return (
    <div>
      <div className="flex h-44 items-end gap-[3px]" role="img" aria-label="Valor fechado por período">
        {buckets.map((b) => (
          <div key={b.key} className="flex h-full flex-1 flex-col justify-end" title={`${b.label}: ${formatCurrency(b.wonValue)} fechados · ${b.issued} emitidos · ${b.lostCount} perdidos`}>
            <div className="bg-success rounded-t-[3px]" style={{ height: b.wonValue ? `${Math.max(2, (b.wonValue / max) * 100)}%` : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-[3px]" aria-hidden>
        {buckets.map((b, i) => (
          <span key={b.key} className="text-muted-foreground min-w-0 flex-1 text-center text-[11px]">
            {i % step === 0 ? b.label : ''}
          </span>
        ))}
      </div>
      <p className="text-muted-foreground mt-3 text-xs">{max > 1 ? `Pico de ${formatCurrency(max)} · ` : "Sem vendas fechadas no período · "}valores pela data de criação do orçamento.</p>
    </div>
  )
}

function ReportBody({ r, days }: { r: BusinessReport; days: ReportDays }) {
  return (
        <div className="space-y-5">
          <div className="grid grid-cols-4 gap-5">
            <Kpi icon={Wallet} label="Receita fechada" value={formatCurrency(r.overview.wonValue)}>
              <Delta kind="relative" value={r.comparison.wonValue} />
            </Kpi>
            <Kpi icon={Target} label="Taxa de fechamento" value={formatPercent(r.overview.closeRate)}>
              <Delta kind="points" value={r.comparison.closeRate} />
            </Kpi>
            <Kpi icon={BarChart3} label="Ticket médio" value={r.overview.avgTicket === null ? '—' : formatCurrency(r.overview.avgTicket)}>
              <Delta kind="relative" value={r.comparison.avgTicket} />
            </Kpi>
            <Kpi icon={Undo2} label="Taxa de desistência" value={formatPercent(r.overview.abandonmentRate)}>
              <Delta kind="points" value={r.comparison.abandonmentRate} goodWhen="down" />
            </Kpi>
          </div>

          <div className="grid grid-cols-3 gap-5">
            <Section className="col-span-2" title="Receita fechada" description={`${RANGES.find((x) => x.value === days)?.label} · ${r.overview.wonCount} vendas · ${r.overview.issued} orçamentos emitidos`}>
              <WonTimeline buckets={r.timeline.buckets} />
            </Section>
            <Section title="Funil do período" description="Para onde foram os orçamentos">
              <div className="grid grid-cols-2 gap-3">
                <Rate label="Conversão" value={r.overview.conversionRate} hint="fechados ÷ ativos" />
                <Rate label="Não finalizadas" value={r.overview.unfinishedRate} hint="perdidos + em aberto" />
                <Rate label="Cancelamento" value={r.overview.cancelRate} hint="cancelados ÷ emitidos" />
                <Rate label="Desistência" value={r.overview.abandonmentRate} hint="perdidos + cliente desistiu" />
              </div>
              <p className="text-muted-foreground mt-3 text-sm">
                Tempo médio para fechar: <strong className="text-foreground">{r.overview.avgDaysToClose === null ? '—' : `${r.overview.avgDaysToClose.toLocaleString('pt-BR')} dias`}</strong>
                {r.overview.medianDaysToClose !== null && <> (mediana {r.overview.medianDaysToClose.toLocaleString('pt-BR')})</>}
              </p>
            </Section>
          </div>

          <div className="grid grid-cols-4 gap-5">
            <Kpi icon={Users} label="Clientes ativos" value={String(r.customers.activeCustomers)}>
              {r.customers.newCustomers} novos · {r.customers.returningCustomers} recorrentes
            </Kpi>
            <Kpi icon={Repeat} label="Clientes recorrentes" value={formatPercent(r.customers.returningRate)}>
              já tinham orçamento antes do período
            </Kpi>
            <Kpi icon={Repeat} label="Recompra" value={formatPercent(r.customers.repeatPurchaseRate)}>
              {r.customers.repeatBuyers} de {r.customers.buyers} compradores fecharam 2+ vezes
            </Kpi>
            <Kpi icon={Wallet} label="Concentração (top 5)" value={formatPercent(r.customers.top5RevenueShare)}>
              da receita vem dos 5 maiores clientes
            </Kpi>
          </div>

          <div className="grid grid-cols-3 gap-5">
            <Section className="col-span-2" title="Melhores clientes" description="Por receita fechada no período">
              {r.customers.top.length === 0 ? (
                <p className="text-muted-foreground py-6 text-center text-sm">Nenhuma venda fechada no período.</p>
              ) : (
                <Table>
                  <THead>
                    <TR>
                      <TH>Cliente</TH>
                      <TH className="text-right">Orçamentos</TH>
                      <TH className="text-right">Fechados</TH>
                      <TH className="text-right">Receita</TH>
                      <TH>Último</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {r.customers.top.map((c) => (
                      <TR key={c.customerId}>
                        <TD>
                          <Link to={`/clientes/${c.customerId}`} className="font-medium hover:underline">{c.name}</Link>
                        </TD>
                        <TD className="text-right">{c.quotes}</TD>
                        <TD className="text-right">{c.wonCount}</TD>
                        <TD className="text-right font-medium">{formatCurrency(c.wonValue)}</TD>
                        <TD className="text-muted-foreground">{formatDate(c.lastQuoteAt)}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
            </Section>

            <Section title="Funil em aberto hoje" description={`${r.pipeline.count} orçamentos · ${formatCurrency(r.pipeline.value)}`}>
              <HorizontalBars
                barClassName="bg-primary/70"
                rows={r.pipeline.aging.map((a) => ({ label: a.label, count: a.count, hint: formatCurrency(a.value) }))}
              />
              <p className={cn('mt-4 rounded-lg p-3 text-sm', r.pipeline.stalled.count ? 'bg-warning/15' : 'bg-secondary text-muted-foreground')}>
                {r.pipeline.stalled.count
                  ? `${r.pipeline.stalled.count} parado${r.pipeline.stalled.count === 1 ? '' : 's'} há mais de ${r.pipeline.stalled.afterDays} dias (${formatCurrency(r.pipeline.stalled.value)}). Vale um retorno ao cliente.`
                  : 'Nenhum orçamento parado.'}
              </p>
              <p className="text-muted-foreground mt-2 text-xs">{r.pipeline.awaitingCount} aguardando resposta do cliente.</p>
            </Section>
          </div>

          <div className="grid grid-cols-3 gap-5">
            <Section title="Cancelamentos" description="Motivos no período">
              {r.cancellations.length === 0 ? (
                <p className="text-muted-foreground flex items-center gap-2 py-4 text-sm"><Ban className="size-4" />Nenhum cancelamento.</p>
              ) : (
                <HorizontalBars rows={r.cancellations.map((c) => ({ label: cancelCategoryLabels[c.category as QuoteCancelCategory] ?? c.category, count: c.count, hint: formatCurrency(c.value) }))} />
              )}
            </Section>
            <Section title="Itens que mais vendem" description="Receita em vendas fechadas">
              {r.topItems.length === 0 ? (
                <p className="text-muted-foreground py-4 text-sm">Sem vendas fechadas.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {r.topItems.slice(0, 6).map((i) => (
                    <li key={i.name} className="flex justify-between gap-3">
                      <span className="truncate">{i.name}</span>
                      <span className="shrink-0 font-medium">{formatCurrency(i.revenue)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
            <Section title="Equipe" description="Desempenho por vendedor">
              {r.team.length === 0 ? (
                <p className="text-muted-foreground py-4 text-sm">Sem orçamentos no período.</p>
              ) : (
                <ul className="space-y-3 text-sm">
                  {r.team.map((t) => (
                    <li key={t.userId ?? 'none'}>
                      <div className="flex justify-between gap-3">
                        <span className="truncate font-medium">{t.name}</span>
                        <span className="shrink-0">{formatCurrency(t.wonValue)}</span>
                      </div>
                      <p className="text-muted-foreground text-xs">{t.issued} emitidos · {t.wonCount} fechados · fechamento {formatPercent(t.closeRate)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Section>
          </div>
        </div>
  )
}

export default function ReportsPage() {
  const [days, setDays] = useState<ReportDays>(90)
  const plan = useApi(() => planService.get(), [])
  const offers = useApi(() => planService.offers(), [])
  const planLoaded = plan.data !== null
  const hasAccess = plan.data?.plan === 'BUSINESS' && !plan.data.expired
  const report = useApi(() => (hasAccess ? reportsService.business(days) : Promise.resolve(null)), [days, hasAccess])
  const err = report.error
  // O servidor também recusa (402) planos sem o recurso; vale o mesmo bloqueio.
  const locked = planLoaded && (!hasAccess || (err !== null && /Business|expirou/.test(err)))
  const r = hasAccess ? report.data : null
  const priceCents = offers.data?.find((o) => o.key === 'BUSINESS')?.priceCents ?? null

  return (
    <>
      <PageHeader
        title="Relatórios"
        description="Visão completa do seu negócio: vendas, clientes e funil."
        actions={
          <div role="group" aria-label="Período" className="bg-secondary inline-flex rounded-lg p-0.5">
            {RANGES.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={o.value === days}
                onClick={() => setDays(o.value)}
                className={cn('rounded-md px-3 py-1 text-sm font-medium transition-colors', o.value === days ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}
              >
                {o.label}
              </button>
            ))}
          </div>
        }
      />

      {locked && (
        <LockedPreview planLabel={plan.data?.label ?? null} expired={plan.data?.expired ?? false} priceCents={priceCents}>
          <ReportBody r={sampleReport} days={90} />
        </LockedPreview>
      )}
      {!locked && err && <Card><ErrorNotice message={err} onRetry={report.reload} /></Card>}
      {!locked && !err && !r && <Card><TableSkeleton rows={6} /></Card>}
      {!locked && r && <ReportBody r={r} days={days} />}
    </>
  )
}
