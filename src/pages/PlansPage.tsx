import { useState } from 'react'

import { PageHeader } from '@/components/shared/PageHeader'
import { ErrorNotice } from '@/components/shared/Pager'
import { TableSkeleton } from '@/components/shared/States'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/AuthContext'
import { CancelPlanDialog } from '@/features/plans/CancelPlanDialog'
import { ChangePlanDialog } from '@/features/plans/ChangePlanDialog'
import { PlanSummary } from '@/features/plans/PlanSummary'
import { UsageCard } from '@/features/plans/UsageCard'
import { errorMessage, useApi } from '@/hooks/useApi'
import { planService, type PlanOffer } from '@/services/plan'

export default function PlansPage() {
  const usage = useApi(() => planService.get(), [])
  const offers = useApi(() => planService.offers(), [])
  const { membership } = useAuth()
  const toast = useToast()
  const canManage = membership?.role === 'OWNER'
  const [plansOpen, setPlansOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  const plan = usage.data
  const sub = plan?.subscription
  const canCancel = canManage && !!sub && (sub.status === 'ACTIVE' || sub.status === 'PAST_DUE')

  /** Desfaz um downgrade agendado: escolher de novo o plano atual. */
  async function keepPlan() {
    if (!plan) return
    setBusy(true)
    try {
      await planService.changePlan(plan.plan as PlanOffer['key'])
      toast('Mudança de plano desfeita.')
      usage.reload()
    } catch (e) {
      toast(errorMessage(e), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Plano e consumo" description="Acompanhe o uso da sua empresa e gerencie a assinatura." />
      {usage.error && <ErrorNotice message={usage.error} onRetry={usage.reload} />}
      {offers.error && <ErrorNotice message={offers.error} onRetry={offers.reload} />}
      {usage.loading && !plan && <TableSkeleton rows={4} />}

      {plan && (
        <div className="space-y-6">
          <PlanSummary
            usage={plan}
            offers={offers.data ?? []}
            canManage={canManage}
            busy={busy || !offers.data}
            onOpenPlans={() => setPlansOpen(true)}
            onKeepPlan={keepPlan}
          />
          <UsageCard usage={plan} />

          <div className="text-muted-foreground flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm">
            <p>Pagamento seguro pelo Mercado Pago. O acesso continua até o fim do ciclo pago se você cancelar.</p>
            {canCancel && (
              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setCancelOpen(true)}>
                Cancelar assinatura
              </Button>
            )}
          </div>
        </div>
      )}

      {plan && offers.data && (
        <ChangePlanDialog open={plansOpen} onOpenChange={setPlansOpen} usage={plan} offers={offers.data} onChanged={usage.reload} />
      )}
      {plan && (
        <CancelPlanDialog open={cancelOpen} onOpenChange={setCancelOpen} accessUntil={sub?.currentPeriodEnd ?? null} onCanceled={usage.reload} />
      )}
    </>
  )
}
