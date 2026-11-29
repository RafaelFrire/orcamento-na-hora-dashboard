import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { errorMessage } from '@/hooks/useApi'
import { formatDate } from '@/lib/format'
import { planService } from '@/services/plan'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Fim do ciclo já pago: até lá o acesso continua. */
  accessUntil: string | null
  onCanceled: () => void
}

export function CancelPlanDialog({ open, onOpenChange, accessUntil, onCanceled }: Props) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function change(next: boolean) {
    if (busy) return
    if (!next) setError('')
    onOpenChange(next)
  }

  async function confirm() {
    setBusy(true)
    setError('')
    try {
      await planService.cancel()
      toast('Assinatura cancelada.')
      onOpenChange(false)
      onCanceled()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={change}
      title="Cancelar assinatura?"
      description="Não haverá novas cobranças."
      footer={
        <>
          <Button variant="outline" onClick={() => change(false)} disabled={busy}>Manter assinatura</Button>
          <Button variant="destructive" onClick={confirm} disabled={busy}>{busy ? 'Cancelando…' : 'Cancelar assinatura'}</Button>
        </>
      }
    >
      <ul className="space-y-2 text-sm leading-relaxed">
        <li>
          {accessUntil ? (
            <>Você continua com acesso completo até <strong>{formatDate(accessUntil)}</strong>, o fim do ciclo já pago.</>
          ) : (
            <>O acesso é encerrado agora, porque não há ciclo pago em andamento.</>
          )}
        </li>
        <li>Depois disso, não será possível gerar orçamentos nem convidar usuários.</li>
        <li>Seus dados (clientes, catálogo, orçamentos e conversas) continuam salvos.</li>
      </ul>
      {error && <p role="alert" className="bg-destructive/10 text-destructive mt-4 rounded-md px-3 py-2 text-sm">{error}</p>}
    </Modal>
  )
}
