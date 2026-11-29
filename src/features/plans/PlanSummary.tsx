import { AlertTriangle, Info } from 'lucide-react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PlanOffer, PlanUsage } from '@/services/plan'

type Tone = 'success' | 'warning' | 'danger' | 'info'

const badgeTone: Record<Tone, string> = {
  success: 'bg-success/15 text-success',
  warning: 'bg-warning/15 text-warning',
  danger: 'bg-destructive/10 text-destructive',
  info: 'bg-accent text-accent-foreground',
}

/** Estado da conta em uma etiqueta curta. */
function planStatus(usage: PlanUsage): { label: string; tone: Tone } {
  const status = usage.subscription?.status
  if (status === 'CANCELING' && !usage.expired) return { label: 'Cancelamento agendado', tone: 'warning' }
  if (status === 'PAST_DUE' && !usage.expired) return { label: 'Pagamento pendente', tone: 'warning' }
  if (usage.expired) return { label: usage.plan === 'TRIAL' ? 'Teste encerrado' : 'Expirado', tone: 'danger' }
  if (usage.plan === 'TRIAL') return { label: 'Teste grátis', tone: 'info' }
  return { label: 'Ativo', tone: 'success' }
}

function priceLine(usage: PlanUsage, price: number | null) {
  const sub = usage.subscription
  if (usage.plan === 'TRIAL') {
    const days = usage.daysLeft ?? 0
    return usage.expired ? 'Seu período de teste terminou.' : `Gratuito por mais ${days} ${days === 1 ? 'dia' : 'dias'}.`
  }
  if (price == null) return ''
  const monthly = `${formatCurrency(price / 100)}/mês`
  if (sub?.status === 'CANCELING') return `${monthly} · sem novas cobranças`
  if (sub?.currentPeriodEnd) return `${monthly} · próxima cobrança em ${formatDate(sub.currentPeriodEnd)}`
  return monthly
}

function Notice({ tone, children, action }: { tone: 'warning' | 'danger' | 'info'; children: ReactNode; action?: ReactNode }) {
  const Icon = tone === 'info' ? Info : AlertTriangle
  return (
    <div
      role={tone === 'info' ? 'status' : 'alert'}
      className={cn(
        'flex flex-wrap items-start justify-between gap-3 rounded-lg px-4 py-3 text-sm',
        tone === 'danger' ? 'bg-destructive/10 text-destructive' : tone === 'warning' ? 'bg-warning/15' : 'bg-accent',
      )}
    >
      <span className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>{children}</span>
      </span>
      {action}
    </div>
  )
}

interface PlanSummaryProps {
  usage: PlanUsage
  offers: PlanOffer[]
  /** Só o proprietário contrata, troca e cancela. */
  canManage: boolean
  busy: boolean
  onOpenPlans: () => void
  onKeepPlan: () => void
}

/** Plano atual: nome, situação, valor e a ação principal (assinar ou alterar). */
export function PlanSummary({ usage, offers, canManage, busy, onOpenPlans, onKeepPlan }: PlanSummaryProps) {
  const sub = usage.subscription
  const status = planStatus(usage)
  const offer = offers.find((o) => o.key === usage.plan)
  const price = sub?.priceCents ?? offer?.priceCents ?? null
  const live = !!sub && ['ACTIVE', 'PAST_DUE', 'CANCELING'].includes(sub.status)
  const canChange = live && sub?.status === 'ACTIVE'
  const pending = sub?.pendingPlan ? offers.find((o) => o.key === sub.pendingPlan) : undefined

  return (
    <Card data-tour="plan-current" className="gap-6 p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-xs tracking-wide uppercase">Seu plano</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-semibold tracking-tight">{usage.label}</h2>
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', badgeTone[status.tone])}>{status.label}</span>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">{priceLine(usage, price)}</p>
        </div>
        {canManage && (canChange || !live) && (
          <Button data-tour="plan-change" onClick={onOpenPlans} disabled={busy}>
            {canChange ? 'Alterar plano' : usage.plan === 'TRIAL' && !usage.expired ? 'Escolher um plano' : 'Assinar um plano'}
          </Button>
        )}
      </div>

      {usage.expired && (
        <Notice tone="danger">Seu acesso expirou. Escolha um plano para voltar a gerar orçamentos.</Notice>
      )}
      {sub?.status === 'PAST_DUE' && !usage.expired && sub.graceEndsAt && (
        <Notice tone="warning">
          Não conseguimos cobrar sua assinatura. Regularize o pagamento no Mercado Pago até <strong>{formatDate(sub.graceEndsAt)}</strong> para não perder o acesso.
        </Notice>
      )}
      {sub?.status === 'CANCELING' && !usage.expired && sub.currentPeriodEnd && (
        <Notice tone="warning">
          Assinatura cancelada. Seu acesso continua até <strong>{formatDate(sub.currentPeriodEnd)}</strong>. Depois disso, não será possível gerar orçamentos. Você poderá assinar de novo a partir dessa data.
        </Notice>
      )}
      {pending && sub?.currentPeriodEnd && sub.status === 'ACTIVE' && (
        <Notice
          tone="info"
          action={
            canManage && (
              <Button size="sm" variant="outline" onClick={onKeepPlan} disabled={busy}>
                Manter {usage.label}
              </Button>
            )
          }
        >
          Mudança para o <strong>{pending.label}</strong> agendada para <strong>{formatDate(sub.currentPeriodEnd)}</strong>, na renovação. Até lá você segue com o {usage.label}.
        </Notice>
      )}
      {!canManage && (
        <p className="text-muted-foreground text-sm">Apenas o proprietário da empresa pode contratar, trocar ou cancelar o plano.</p>
      )}
    </Card>
  )
}
