import { Info } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PlanUsage } from '@/services/plan'

interface MeterProps {
  label: string
  used: number
  limit: number
  hint: string
  /** Texto de "quanto sobra" no singular e no plural, ex.: ["restante", "restantes"]. */
  left: [string, string]
  /** Explicação exibida ao passar o mouse (ou focar) no ícone de ajuda ao lado do título. */
  help?: string
}

const AI_HELP =
  'Cada vez que a IA lê um pedido ou conversa e monta um orçamento conta como 1 geração, mesmo que você gere de novo ou descarte o resultado. Gerar o orçamento a partir do que a IA montou não consome outra. O preenchimento manual não conta.'
const REMAINING: [string, string] = ['restante', 'restantes']
const SEATS: [string, string] = ['vaga livre', 'vagas livres']

function Meter({ label, used, limit, hint, left, help }: MeterProps) {
  const remaining = Math.max(0, limit - used)
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0
  const full = limit > 0 && used >= limit
  const near = !full && pct >= 80
  return (
    <div className="space-y-3">
      <div>
        <p className="flex items-center gap-1.5 text-sm font-medium">
          {label}
          {help && (
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={`Sobre ${label}`} className="text-muted-foreground hover:text-foreground focus-visible:ring-ring rounded-full outline-none focus-visible:ring-2">
                  <Info className="size-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-64">
                {help}
              </TooltipContent>
            </Tooltip>
          )}
        </p>
        <p className="text-muted-foreground text-xs">{hint}</p>
      </div>
      <p className="tabular-nums">
        <span className="text-4xl font-semibold tracking-tight">{used}</span>
        <span className="text-muted-foreground text-sm"> de {limit}</span>
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={used}
        className="bg-muted h-2.5 overflow-hidden rounded-full"
      >
        <div className={cn('h-full rounded-full transition-all', full ? 'bg-destructive' : near ? 'bg-warning' : 'bg-primary')} style={{ width: `${pct}%` }} />
      </div>
      <p className={cn('text-xs', full ? 'text-destructive font-medium' : near ? 'text-warning font-medium' : 'text-muted-foreground')}>
        {full ? 'Limite atingido' : `${remaining} ${remaining === 1 ? left[0] : left[1]}${near ? ' · quase no limite' : ''}`}
      </p>
    </div>
  )
}

function periodLabel(usage: PlanUsage) {
  if (usage.plan === 'TRIAL') return usage.trialEndsAt ? `Período de teste até ${formatDate(usage.trialEndsAt)}` : 'Período de teste'
  const end = usage.subscription?.currentPeriodEnd
  return end ? `Ciclo atual: ${formatDate(usage.periodStart)} a ${formatDate(end)}` : `Ciclo iniciado em ${formatDate(usage.periodStart)}`
}

/** Consumo da conta no ciclo: é o centro da tela de planos. */
export function UsageCard({ usage }: { usage: PlanUsage }) {
  const trial = usage.plan === 'TRIAL'
  const resets = trial ? 'No período de teste' : 'Renova a cada ciclo'
  return (
    <TooltipProvider>
    <Card data-tour="plan-usage" className="gap-8 p-8">
      <div>
        <h2 className="text-lg font-semibold">Consumo da conta</h2>
        <p className="text-muted-foreground text-sm">{periodLabel(usage)}</p>
      </div>
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
        <Meter label="Orçamentos" used={usage.quotes.used} limit={usage.quotes.limit} hint={resets} left={REMAINING} />
        {usage.aiDrafts && <Meter label="Gerações com IA" used={usage.aiDrafts.used} limit={usage.aiDrafts.limit} hint={resets} left={REMAINING} help={AI_HELP} />}
        <Meter label="Usuários" used={usage.users.used} limit={usage.users.limit} hint="Membros e convites" left={SEATS} />
        {usage.catalogItems && <Meter label="Itens no catálogo" used={usage.catalogItems.used} limit={usage.catalogItems.limit} hint="Total cadastrado" left={SEATS} />}
      </div>
    </Card>
    </TooltipProvider>
  )
}
