import { Briefcase, Building2, Check, Rocket, type LucideIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { errorMessage } from '@/hooks/useApi'
import { formatCurrency, formatDate } from '@/lib/format'
import { goTo } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { planService, type PlanOffer, type PlanUsage } from '@/services/plan'

type Action = 'CURRENT' | 'SUBSCRIBE' | 'UPGRADE' | 'DOWNGRADE' | 'KEEP'

interface Choice {
  offer: PlanOffer
  action: Action
  /** Motivo pelo qual a troca não pode ser feita agora. */
  blocker: string | null
  /** Plano para o qual há um downgrade agendado. */
  scheduled: boolean
}

const planIcon: Record<PlanOffer['key'], LucideIcon> = {
  START: Rocket,
  PROFESSIONAL: Briefcase,
  BUSINESS: Building2,
}

const buttonText: Record<Action, string> = {
  CURRENT: 'Plano atual',
  SUBSCRIBE: 'Assinar',
  UPGRADE: 'Fazer upgrade',
  DOWNGRADE: 'Fazer downgrade',
  KEEP: 'Manter este plano',
}

const confirmLabel: Record<Action, string> = {
  CURRENT: '',
  SUBSCRIBE: 'Continuar para o pagamento',
  UPGRADE: 'Confirmar upgrade',
  DOWNGRADE: 'Confirmar downgrade',
  KEEP: 'Manter plano atual',
}

/** Nome acessível do botão de cada card (o texto visível é curto; o plano vem no nome). */
function actionName(c: Choice) {
  switch (c.action) {
    case 'SUBSCRIBE': return `Assinar ${c.offer.label}`
    case 'UPGRADE': return `Fazer upgrade para ${c.offer.label}`
    case 'DOWNGRADE': return `Fazer downgrade para ${c.offer.label}`
    case 'KEEP': return `Manter ${c.offer.label}`
    case 'CURRENT': return 'Plano atual'
  }
}

/** Serviços incluídos: limites do plano e os recursos descritos pela API. */
function included(o: PlanOffer) {
  const { users, quotes, aiDrafts, catalogItems } = o.limits
  return [
    users === 1 ? '1 usuário' : `Até ${users} usuários`,
    `${quotes} orçamentos por mês`,
    `${aiDrafts} gerações com IA por mês`,
    `Catálogo de até ${catalogItems.toLocaleString('pt-BR')} itens`,
    ...o.features,
  ]
}

function limitsLine(o: PlanOffer) {
  const { users, quotes, aiDrafts, catalogItems } = o.limits
  return [
    users === 1 ? '1 usuário' : `${users} usuários`,
    `${quotes} orçamentos/mês`,
    `${aiDrafts} rascunhos com IA/mês`,
    `${catalogItems.toLocaleString('pt-BR')} itens no catálogo`,
  ].join(' · ')
}

/** O downgrade só passa se o que a empresa já usa couber no plano menor (a API confere de novo). */
function downgradeBlocker(o: PlanOffer, usage: PlanUsage) {
  if (usage.users.used > o.limits.users) {
    return `Reduza para ${o.limits.users} usuário(s) antes de mudar: hoje há ${usage.users.used} (membros e convites).`
  }
  if (usage.catalogItems && usage.catalogItems.used > o.limits.catalogItems) {
    return `Reduza o catálogo para ${o.limits.catalogItems} itens antes de mudar: hoje há ${usage.catalogItems.used}.`
  }
  return null
}

function buildChoices(usage: PlanUsage, offers: PlanOffer[]): { choices: Choice[]; changing: boolean } {
  const sub = usage.subscription
  if (!sub || sub.status !== 'ACTIVE') {
    return { changing: false, choices: offers.map((offer) => ({ offer, action: 'SUBSCRIBE' as const, blocker: null, scheduled: false })) }
  }

  const currentPrice = sub.priceCents ?? offers.find((o) => o.key === usage.plan)?.priceCents ?? 0
  const choices = offers.map<Choice>((offer) => {
    const scheduled = sub.pendingPlan === offer.key
    // Com downgrade agendado, escolher o plano atual desfaz a mudança.
    if (offer.key === usage.plan) return { offer, action: sub.pendingPlan ? 'KEEP' : 'CURRENT', blocker: null, scheduled }
    const up = offer.priceCents > currentPrice
    return { offer, action: up ? 'UPGRADE' : 'DOWNGRADE', blocker: up ? null : downgradeBlocker(offer, usage), scheduled }
  })
  return { changing: true, choices }
}

function summary(c: Choice, usage: PlanUsage) {
  const end = usage.subscription?.currentPeriodEnd
  const price = `${formatCurrency(c.offer.priceCents / 100)}/mês`
  switch (c.action) {
    case 'SUBSCRIBE':
      return `Cobrança mensal de ${price}. Você será levado ao Mercado Pago para informar o cartão, e o plano só passa a valer depois da confirmação do pagamento.`
    case 'UPGRADE':
      return `Os limites do ${c.offer.label} valem a partir de agora. O novo valor, ${price}, entra na próxima cobrança${end ? ` (${formatDate(end)})` : ''}. Não há cobrança extra hoje.`
    case 'DOWNGRADE':
      return `O ${c.offer.label} começa na próxima renovação${end ? `, em ${formatDate(end)}` : ''}. Até lá você continua com o ${usage.label} e seus limites. O novo valor, ${price}, vale a partir da renovação.`
    case 'KEEP':
      return `A mudança agendada será desfeita e você continua no ${c.offer.label}, ${price}.`
    case 'CURRENT':
      return ''
  }
}

function PlanCard({ choice, changing, onChoose }: { choice: Choice; changing: boolean; onChoose: () => void }) {
  const { offer, action, blocker, scheduled } = choice
  const current = action === 'CURRENT' || action === 'KEEP'
  const Icon = planIcon[offer.key]
  return (
    <li
      aria-label={current ? `${offer.label} (plano atual)` : offer.label}
      className={cn('bg-card flex flex-col rounded-xl border p-5', current && 'border-primary ring-primary/30 ring-2')}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
          <Icon className="size-5" aria-hidden />
        </span>
        {current ? (
          <span className="bg-primary text-primary-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">Plano atual</span>
        ) : scheduled ? (
          <span className="bg-accent text-accent-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">Agendado</span>
        ) : offer.recommended && !changing ? (
          <span className="bg-primary/10 text-primary rounded-full px-2.5 py-0.5 text-xs font-medium">Recomendado</span>
        ) : null}
      </div>

      <h3 className="mt-4 text-lg font-semibold">{offer.label}</h3>
      <p className="text-muted-foreground mt-1 min-h-10 text-sm">{offer.tagline}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {formatCurrency(offer.priceCents / 100)}
        <span className="text-muted-foreground text-sm font-normal">/mês</span>
      </p>

      <Button
        className="mt-4 w-full"
        variant={action === 'UPGRADE' || action === 'SUBSCRIBE' ? 'default' : 'outline'}
        aria-label={actionName(choice)}
        disabled={action === 'CURRENT' || !!blocker}
        onClick={onChoose}
      >
        {buttonText[action]}
      </Button>
      {blocker && <p className="text-destructive mt-2 text-xs">{blocker}</p>}

      <div className="mt-5 border-t pt-4">
        <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wide uppercase">O que está incluído</p>
        <ul className="space-y-2 text-sm">
          {included(offer).map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  usage: PlanUsage
  offers: PlanOffer[]
  /** Chamado depois de uma troca feita com sucesso, para recarregar o plano. */
  onChanged: () => void
}

/** Planos lado a lado, cada um em um card, com o atual marcado; escolher outro leva à confirmação. */
export function ChangePlanDialog({ open, onOpenChange, usage, offers, onChanged }: Props) {
  const toast = useToast()
  const [selected, setSelected] = useState<Choice | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { choices, changing } = buildChoices(usage, offers)

  function change(next: boolean) {
    if (busy) return
    if (!next) {
      setSelected(null)
      setError('')
    }
    onOpenChange(next)
  }

  async function confirm() {
    if (!selected) return
    setBusy(true)
    setError('')
    try {
      if (selected.action === 'SUBSCRIBE') {
        const { checkoutUrl } = await planService.checkout(selected.offer.key)
        goTo(checkoutUrl)
        return // segue ocupado até o redirecionamento
      }
      const res = await planService.changePlan(selected.offer.key)
      const end = usage.subscription?.currentPeriodEnd
      toast(
        res.change === 'UPGRADE'
          ? `Upgrade concluído: você já está no ${selected.offer.label}.`
          : res.change === 'DOWNGRADE'
            ? `Downgrade agendado${end ? ` para ${formatDate(end)}` : ''}.`
            : 'Mudança de plano desfeita.',
      )
      setSelected(null)
      setBusy(false)
      onOpenChange(false)
      onChanged()
    } catch (e) {
      setError(errorMessage(e))
      setBusy(false)
    }
  }

  if (selected) {
    return (
      <Modal
        open={open}
        onOpenChange={change}
        className="max-w-lg"
        title={selected.action === 'KEEP' ? `Manter o ${selected.offer.label}` : `${selected.action === 'SUBSCRIBE' ? 'Assinar' : 'Mudar para'} o ${selected.offer.label}`}
        description={limitsLine(selected.offer)}
        footer={
          <>
            <Button variant="outline" onClick={() => { setSelected(null); setError('') }} disabled={busy}>Voltar</Button>
            <Button onClick={confirm} disabled={busy}>{busy ? 'Aguarde…' : confirmLabel[selected.action]}</Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed">{summary(selected, usage)}</p>
        {error && <p role="alert" className="bg-destructive/10 text-destructive mt-4 rounded-md px-3 py-2 text-sm">{error}</p>}
      </Modal>
    )
  }

  return (
    <Modal
      open={open}
      onOpenChange={change}
      className="max-h-[92vh] max-w-5xl overflow-y-auto"
      title={changing ? 'Alterar plano' : 'Escolha seu plano'}
      description={changing ? 'Upgrade vale na hora. Downgrade vale na próxima renovação.' : 'Cobrança mensal pelo Mercado Pago. Cancele quando quiser.'}
    >
      <ul className="grid gap-4 md:grid-cols-3">
        {choices.map((c) => (
          <PlanCard key={c.offer.key} choice={c} changing={changing} onChoose={() => setSelected(c)} />
        ))}
      </ul>
    </Modal>
  )
}
