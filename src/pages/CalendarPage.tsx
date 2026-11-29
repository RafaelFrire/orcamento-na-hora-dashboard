import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Phone, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { ErrorNotice } from '@/components/shared/Pager'
import { PageHeader } from '@/components/shared/PageHeader'
import { EmptyState, TableSkeleton } from '@/components/shared/States'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Modal } from '@/components/ui/dialog'
import {
  dayKey,
  dayNumber,
  periodTitle,
  rangeFor,
  shift,
  timeLabel,
  todayKey,
  visibleDays,
  weekdayShort,
  type CalendarView,
} from '@/features/calendar/dates'
import { QuoteStatusBadge } from '@/features/quotes/QuoteStatusBadge'
import { useApi } from '@/hooks/useApi'
import { useQuoteActions } from '@/hooks/useQuoteActions'
import { formatCurrency, formatQuoteNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { quotesService } from '@/services/quotes'
import type { CalendarEntry } from '@/types'

const views: { key: CalendarView; label: string }[] = [
  { key: 'day', label: 'Dia' },
  { key: 'week', label: 'Semana' },
  { key: 'month', label: 'Mês' },
]

const outcomeStyle = {
  PENDING: 'bg-accent text-accent-foreground',
  WON: 'bg-success/15 text-success',
  LOST: 'bg-secondary text-muted-foreground',
  AWAITING_RESPONSE: 'bg-warning/15 text-foreground',
  COMPLETED: 'bg-primary/15 text-primary',
} as const

function EventChip({ entry, onOpen, detailed }: { entry: CalendarEntry; onOpen: (e: CalendarEntry) => void; detailed?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      title={`${timeLabel(entry.scheduledAt)} · ${entry.customer.name}`}
      className={cn('w-full rounded-md px-2 py-1 text-left text-xs transition-opacity hover:opacity-80', outcomeStyle[entry.outcome])}
    >
      <span className="font-semibold">{timeLabel(entry.scheduledAt)}</span> <span className="truncate">{entry.customer.name}</span>
      {detailed && entry.serviceAddress && <span className="mt-0.5 block truncate opacity-80">{entry.serviceAddress}</span>}
    </button>
  )
}

function MonthView({ anchor, byDay, onOpen, onPickDay }: { anchor: string; byDay: Map<string, CalendarEntry[]>; onOpen: (e: CalendarEntry) => void; onPickDay: (d: string) => void }) {
  const days = visibleDays('month', anchor)
  const today = todayKey()
  return (
    <div className="grid grid-cols-7 overflow-hidden rounded-lg border" role="grid" aria-label="Calendário do mês">
      {days.slice(0, 7).map((d) => (
        <div key={d} className="bg-muted/40 text-muted-foreground border-b px-2 py-1.5 text-xs font-medium uppercase">{weekdayShort(d)}</div>
      ))}
      {days.map((d) => {
        const list = byDay.get(d) ?? []
        const inMonth = d.slice(0, 7) === anchor.slice(0, 7)
        return (
          <div key={d} role="gridcell" className={cn('min-h-28 space-y-1 border-t border-l p-1.5 first:border-l-0 [&:nth-child(7n+1)]:border-l-0', !inMonth && 'bg-muted/30')}>
            <button
              type="button"
              onClick={() => onPickDay(d)}
              aria-label={`Ver o dia ${dayNumber(d)}`}
              className={cn('flex size-6 items-center justify-center rounded-full text-xs hover:bg-accent', !inMonth && 'text-muted-foreground', d === today && 'bg-primary text-primary-foreground hover:bg-primary font-semibold')}
            >
              {dayNumber(d)}
            </button>
            {list.slice(0, 3).map((e) => <EventChip key={e.id} entry={e} onOpen={onOpen} />)}
            {list.length > 3 && (
              <button type="button" onClick={() => onPickDay(d)} className="text-muted-foreground hover:text-foreground px-1 text-xs">
                +{list.length - 3} mais
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}

function WeekView({ anchor, byDay, onOpen, onPickDay }: { anchor: string; byDay: Map<string, CalendarEntry[]>; onOpen: (e: CalendarEntry) => void; onPickDay: (d: string) => void }) {
  const today = todayKey()
  return (
    <div className="grid grid-cols-7 gap-2" aria-label="Calendário da semana">
      {visibleDays('week', anchor).map((d) => {
        const list = byDay.get(d) ?? []
        return (
          <div key={d} className={cn('min-h-64 rounded-lg border p-2', d === today && 'border-primary')}>
            <button type="button" onClick={() => onPickDay(d)} aria-label={`Ver o dia ${dayNumber(d)}`} className="mb-2 w-full text-left">
              <span className="text-muted-foreground block text-xs uppercase">{weekdayShort(d)}</span>
              <span className={cn('text-lg font-semibold', d === today && 'text-primary')}>{dayNumber(d)}</span>
            </button>
            <div className="space-y-1.5">
              {list.length === 0 && <p className="text-muted-foreground text-xs">Livre</p>}
              {list.map((e) => <EventChip key={e.id} entry={e} onOpen={onOpen} detailed />)}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function DayView({ list, onOpen }: { list: CalendarEntry[]; onOpen: (e: CalendarEntry) => void }) {
  if (list.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={CalendarDays}
          title="Nenhum serviço neste dia"
          description="Os serviços aparecem aqui conforme a data informada em cada orçamento."
          action={<Button asChild><Link to="/orcamentos/novo"><Plus /> Novo orçamento</Link></Button>}
        />
      </Card>
    )
  }
  return (
    <ul className="space-y-3" aria-label="Serviços do dia">
      {list.map((e) => (
        <li key={e.id}>
          <button type="button" onClick={() => onOpen(e)} className="bg-card hover:bg-accent/40 flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-colors">
            <span className="text-primary w-14 shrink-0 text-lg font-semibold">{timeLabel(e.scheduledAt)}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{e.customer.name}</span>
              <span className="text-muted-foreground block truncate text-sm">{e.serviceAddress ?? 'Endereço não informado'}</span>
            </span>
            <span className="text-muted-foreground hidden text-sm sm:block">{formatQuoteNumber(e.number)}</span>
            <span className="font-medium">{formatCurrency(e.total)}</span>
            <QuoteStatusBadge quote={{ status: 'ACTIVE', outcome: e.outcome }} />
          </button>
        </li>
      ))}
    </ul>
  )
}

function EntryModal({ entry, onClose }: { entry: CalendarEntry | null; onClose: () => void }) {
  const actions = useQuoteActions()
  if (!entry) return null
  const date = new Date(entry.scheduledAt).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', weekday: 'long', day: '2-digit', month: 'long', hour: '2-digit', minute: '2-digit' })
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title={entry.customer.name}
      description={`${formatQuoteNumber(entry.number)} · ${date}`}
      footer={<Button variant="outline" onClick={() => actions.viewPdf(entry)}>Ver orçamento (PDF)</Button>}
    >
      <dl className="space-y-3 text-sm">
        <div className="flex items-center gap-2"><MapPin className="text-muted-foreground size-4 shrink-0" /> {entry.serviceAddress ?? 'Endereço não informado'}</div>
        {entry.customer.phone && <div className="flex items-center gap-2"><Phone className="text-muted-foreground size-4 shrink-0" /> {entry.customer.phone}</div>}
        <div className="flex items-center justify-between border-t pt-3">
          <QuoteStatusBadge quote={{ status: 'ACTIVE', outcome: entry.outcome }} />
          <span className="font-semibold">{formatCurrency(entry.total)}</span>
        </div>
      </dl>
    </Modal>
  )
}

export default function CalendarPage() {
  const [view, setView] = useState<CalendarView>('month')
  const [anchor, setAnchor] = useState(todayKey())
  const [selected, setSelected] = useState<CalendarEntry | null>(null)

  const { from, to } = rangeFor(view, anchor)
  const { data, loading, error, reload } = useApi(() => quotesService.calendar(from, to), [from, to])

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEntry[]>()
    for (const e of data ?? []) {
      const k = dayKey(e.scheduledAt)
      map.set(k, [...(map.get(k) ?? []), e])
    }
    return map
  }, [data])

  const pickDay = (d: string) => {
    setAnchor(d)
    setView('day')
  }

  return (
    <>
      <PageHeader
        title="Calendário"
        description="Seus serviços agendados, pela data combinada em cada orçamento."
        actions={<Button asChild><Link to="/orcamentos/novo"><Plus /> Novo orçamento</Link></Button>}
      />

      <div className="mb-4 flex flex-wrap items-center gap-3" data-tour="calendar-toolbar">
        <Button variant="outline" onClick={() => setAnchor(todayKey())}>Hoje</Button>
        <div className="flex items-center">
          <Button variant="ghost" size="icon" aria-label="Período anterior" onClick={() => setAnchor(shift(view, anchor, -1))}><ChevronLeft /></Button>
          <Button variant="ghost" size="icon" aria-label="Próximo período" onClick={() => setAnchor(shift(view, anchor, 1))}><ChevronRight /></Button>
        </div>
        <h2 className="text-lg font-semibold" aria-live="polite">{periodTitle(view, anchor)}</h2>
        <div className="bg-muted ml-auto flex rounded-lg p-0.5" role="group" aria-label="Modo de visualização">
          {views.map((v) => (
            <button
              key={v.key}
              type="button"
              aria-pressed={view === v.key}
              onClick={() => setView(v.key)}
              className={cn('rounded-md px-3 py-1 text-sm font-medium transition-colors', view === v.key ? 'bg-card shadow-xs' : 'text-muted-foreground hover:text-foreground')}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <ErrorNotice message={error} onRetry={reload} />
      ) : loading && !data ? (
        <TableSkeleton rows={6} />
      ) : (
        <div data-tour="calendar-grid" className={cn(loading && 'opacity-60 transition-opacity')}>
          {view === 'month' && <MonthView anchor={anchor} byDay={byDay} onOpen={setSelected} onPickDay={pickDay} />}
          {view === 'week' && <WeekView anchor={anchor} byDay={byDay} onOpen={setSelected} onPickDay={pickDay} />}
          {view === 'day' && <DayView list={byDay.get(anchor) ?? []} onOpen={setSelected} />}
        </div>
      )}

      <p className="text-muted-foreground mt-3 text-xs">
        Clique num dia para ver os serviços dele. Orçamentos cancelados não aparecem.
      </p>
      <EntryModal entry={selected} onClose={() => setSelected(null)} />
    </>
  )
}
