import { CalendarDays, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { ErrorNotice } from '@/components/shared/Pager'
import { EmptyState } from '@/components/shared/States'
import { Skeleton } from '@/components/ui/skeleton'
import { QuoteStatusBadge } from '@/features/quotes/QuoteStatusBadge'
import { useApi } from '@/hooks/useApi'
import { formatQuoteNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { quotesService } from '@/services/quotes'
import type { CalendarEntry } from '@/types'

import { dayKey, relativeDayLabel, timeLabel, todayKey, windowFrom } from './dates'

const RANGES = [
  { value: 'today', label: 'Hoje', days: 1 },
  { value: 'week', label: 'Próximos 7 dias', days: 7 },
] as const

const MAX_ROWS = 6

/** Agenda resumida do dashboard: serviços de hoje ou dos próximos 7 dias. */
export function AgendaCard() {
  const [range, setRange] = useState<(typeof RANGES)[number]['value']>('today')
  const today = todayKey()
  const days = RANGES.find((r) => r.value === range)!.days
  const { from, to } = windowFrom(today, days)
  const { data, loading, error, reload } = useApi(() => quotesService.calendar(from, to), [from, to])

  const rows = useMemo(() => (data ?? []).slice(0, MAX_ROWS), [data])
  const extra = (data?.length ?? 0) - rows.length

  return (
    <section data-tour="agenda" aria-label="Agenda" className="bg-card mt-5 rounded-xl border p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Agenda</h2>
          <p className="text-muted-foreground text-xs">Serviços agendados pela data de cada orçamento.</p>
        </div>
        <div className="flex items-center gap-3">
          <div role="group" aria-label="Período da agenda" className="bg-secondary inline-flex rounded-lg p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                aria-pressed={r.value === range}
                onClick={() => setRange(r.value)}
                className={cn('rounded-md px-3 py-1 text-sm font-medium transition-colors', r.value === range ? 'bg-card shadow-sm' : 'text-muted-foreground hover:text-foreground')}
              >
                {r.label}
              </button>
            ))}
          </div>
          <Link to="/calendario" className="text-primary text-sm underline-offset-4 hover:underline">Abrir calendário</Link>
        </div>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="space-y-2" role="status" aria-label="Carregando agenda">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : rows.length === 0 ? (
        <EmptyState icon={CalendarDays} title={range === 'today' ? 'Nada agendado para hoje' : 'Nada agendado nos próximos 7 dias'} description="Os serviços aparecem aqui conforme a data informada em cada orçamento." />
      ) : (
        <ul className={cn('divide-y', loading && 'opacity-60')} aria-label="Serviços agendados">
          {rows.map((e: CalendarEntry) => (
            <li key={e.id} className="flex items-center gap-4 py-2.5">
              <div className="w-24 shrink-0">
                {range === 'week' && <p className="text-muted-foreground text-xs">{relativeDayLabel(dayKey(e.scheduledAt), today)}</p>}
                <p className="text-primary font-semibold">{timeLabel(e.scheduledAt)}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{e.customer.name} <span className="text-muted-foreground font-normal">· {formatQuoteNumber(e.number)}</span></p>
                <p className="text-muted-foreground flex items-center gap-1 truncate text-xs"><MapPin className="size-3 shrink-0" /> {e.serviceAddress ?? 'Endereço não informado'}</p>
              </div>
              <QuoteStatusBadge quote={{ status: 'ACTIVE', outcome: e.outcome }} />
            </li>
          ))}
        </ul>
      )}
      {extra > 0 && <p className="text-muted-foreground mt-2 text-xs">+{extra} {extra === 1 ? 'serviço' : 'serviços'} no <Link to="/calendario" className="underline">calendário</Link>.</p>}
    </section>
  )
}
