import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { Popover as PopoverPrimitive } from 'radix-ui'
import * as React from 'react'

import { addMonths, dayNumber, periodTitle, todayKey, visibleDays, weekdayShort } from '@/features/calendar/dates'
import { cn } from '@/lib/utils'

const DEFAULT_TIME = '09:00'

/** "2026-12-05" -> "05/12/2026". */
const brDate = (key: string) => `${key.slice(8, 10)}/${key.slice(5, 7)}/${key.slice(0, 4)}`

interface Props {
  /** "AAAA-MM-DDTHH:mm" (horário de São Paulo) ou vazio. */
  value: string
  onChange: (value: string) => void
  id?: string
  placeholder?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
  'aria-required'?: boolean
}

/** Seletor de data (calendário em popover) + horário. Mantém o mesmo formato do antigo datetime-local. */
export function DateTimePicker({ value, onChange, id, placeholder = 'Escolha a data', ...aria }: Props) {
  const [open, setOpen] = React.useState(false)
  const date = value.slice(0, 10)
  const time = value.slice(11, 16)
  const [month, setMonth] = React.useState(date || todayKey())
  const today = todayKey()

  const pick = (key: string) => {
    onChange(`${key}T${time || DEFAULT_TIME}`)
    setOpen(false)
  }

  return (
    <div className="flex gap-2">
      <PopoverPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (next) setMonth(date || todayKey())
          setOpen(next)
        }}
      >
        <PopoverPrimitive.Trigger asChild>
          <button
            id={id}
            type="button"
            {...aria}
            className={cn(
              'border-input bg-card focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border px-3 text-left text-sm outline-none transition-shadow focus-visible:ring-[3px] aria-invalid:ring-[3px]',
              !date && 'text-muted-foreground',
            )}
          >
            <CalendarDays className="text-muted-foreground size-4 shrink-0" />
            <span className="truncate">{date ? brDate(date) : placeholder}</span>
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className="bg-popover text-popover-foreground z-50 w-72 rounded-lg border p-3 shadow-md outline-none"
          >
            <div className="mb-2 flex items-center justify-between">
              <button type="button" aria-label="Mês anterior" onClick={() => setMonth(addMonths(month, -1))} className="hover:bg-accent rounded-md p-1.5">
                <ChevronLeft className="size-4" />
              </button>
              <p className="text-sm font-medium" aria-live="polite">{periodTitle('month', month)}</p>
              <button type="button" aria-label="Próximo mês" onClick={() => setMonth(addMonths(month, 1))} className="hover:bg-accent rounded-md p-1.5">
                <ChevronRight className="size-4" />
              </button>
            </div>
            <div className="text-muted-foreground mb-1 grid grid-cols-7 text-center text-xs">
              {visibleDays('week', today).map((d) => <span key={d}>{weekdayShort(d).slice(0, 3)}</span>)}
            </div>
            <div className="grid grid-cols-7 gap-0.5" role="grid" aria-label="Dias do mês">
              {visibleDays('month', month).map((d) => {
                const inMonth = d.slice(0, 7) === month.slice(0, 7)
                const selected = d === date
                return (
                  <button
                    key={d}
                    type="button"
                    aria-label={brDate(d)}
                    aria-pressed={selected}
                    onClick={() => pick(d)}
                    className={cn(
                      'h-8 rounded-md text-sm transition-colors',
                      selected ? 'bg-primary text-primary-foreground' : 'hover:bg-accent',
                      !inMonth && !selected && 'text-muted-foreground/50',
                      d === today && !selected && 'border-primary border font-semibold',
                    )}
                  >
                    {dayNumber(d)}
                  </button>
                )
              })}
            </div>
            <button type="button" onClick={() => pick(today)} className="text-primary mt-2 w-full text-center text-xs underline-offset-4 hover:underline">
              Hoje
            </button>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      <input
        type="time"
        aria-label="Horário"
        value={time}
        disabled={!date}
        onChange={(e) => date && onChange(`${date}T${e.target.value || DEFAULT_TIME}`)}
        className="border-input bg-card focus-visible:border-ring focus-visible:ring-ring/30 h-9 w-28 rounded-md border px-3 text-sm outline-none transition-shadow focus-visible:ring-[3px] disabled:opacity-50"
      />
    </div>
  )
}
