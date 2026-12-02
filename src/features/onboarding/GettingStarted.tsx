import { Check, Circle, FlaskConical, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { useAuth } from '@/contexts/AuthContext'
import { errorMessage, useApi } from '@/hooks/useApi'
import { catalogService } from '@/services/catalog'
import { customersService } from '@/services/customers'
import { quotesService } from '@/services/quotes'

const dismissKey = (userId: string) => `getting-started-dismissed:${userId}`

export const SAMPLE_CUSTOMER_NAME = 'Cliente de Teste (exemplo)'
export const SAMPLE_ITEM_NAME = 'Serviço de exemplo'

function readDismissed(userId?: string) {
  try {
    return !!userId && localStorage.getItem(dismissKey(userId)) === '1'
  } catch {
    return false
  }
}

/**
 * Guia "Primeiros passos" do painel: mostra o que falta para o primeiro orçamento
 * e oferece dados de exemplo (cliente e item de teste) para experimentar sem medo.
 */
export function GettingStarted() {
  const { user, membership } = useAuth()
  const toast = useToast()
  const canEdit = membership?.role === 'OWNER' || membership?.role === 'ADMIN'
  const [dismissed, setDismissed] = useState(() => readDismissed(user?.id))
  const [creating, setCreating] = useState(false)

  const customers = useApi(() => customersService.list({ pageSize: 1 }), [])
  const items = useApi(() => catalogService.items({ pageSize: 1 }), [])
  const quotes = useApi(() => quotesService.list({ pageSize: 1 }), [])

  const loaded = !!(customers.data && items.data && quotes.data)
  if (dismissed || !loaded) return null

  const hasItem = items.data!.pagination.total > 0
  const hasCustomer = customers.data!.pagination.total > 0
  const hasQuote = quotes.data!.pagination.total > 0
  if (hasItem && hasCustomer && hasQuote) return null

  const steps = [
    { done: hasItem, title: 'Cadastre seu primeiro produto ou serviço', hint: 'É a base de todo orçamento. Dá para importar uma lista pronta do seu nicho.', to: '/catalogo', cta: 'Ir para o Catálogo' },
    { done: hasCustomer, title: 'Cadastre seu primeiro cliente', hint: 'Nome e telefone bastam. CPF/CNPJ e endereço são opcionais.', to: '/clientes', cta: 'Ir para Clientes' },
    { done: hasQuote, title: 'Crie seu primeiro orçamento', hint: 'Escolha o cliente, adicione os itens e gere o PDF para enviar.', to: '/orcamentos/novo', cta: 'Criar orçamento' },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const needSample = !hasCustomer || (canEdit && !hasItem)

  function dismiss() {
    try {
      if (user?.id) localStorage.setItem(dismissKey(user.id), '1')
    } catch {
      /* armazenamento indisponível: o guia pode reaparecer */
    }
    setDismissed(true)
  }

  async function createSamples() {
    setCreating(true)
    try {
      if (!hasCustomer) {
        await customersService.create({ name: SAMPLE_CUSTOMER_NAME, phone: '(11) 90000-0000', email: 'teste@exemplo.com', address: 'Rua das Flores, 100 - Centro' })
      }
      if (canEdit && !hasItem) {
        const segs = await catalogService.segments()
        const segment = segs.data.find((s) => s.active) ?? (await catalogService.createSegment('Serviços'))
        await catalogService.createItem({ segmentId: segment.id, name: SAMPLE_ITEM_NAME, description: 'Item criado como exemplo. Pode editar ou excluir à vontade.', basePrice: '150.00', unit: 'UN' })
      }
      toast('Dados de exemplo criados. Agora é só montar um orçamento com eles.')
      customers.reload()
      items.reload()
    } catch (err) {
      toast(errorMessage(err))
    } finally {
      setCreating(false)
    }
  }

  return (
    <Card data-tour="getting-started" className="mb-5 gap-4 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-semibold">Primeiros passos</h2>
          <p className="text-muted-foreground text-sm">{doneCount} de {steps.length} concluídos. Siga a ordem abaixo para enviar seu primeiro orçamento.</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="Dispensar primeiros passos" onClick={dismiss}><X className="size-4" /></Button>
      </div>
      <ol className="space-y-3">
        {steps.map((s) => (
          <li key={s.title} className="flex items-start gap-3">
            {s.done ? <Check className="text-success mt-0.5 size-5 shrink-0" aria-label="Concluído" /> : <Circle className="text-muted-foreground mt-0.5 size-5 shrink-0" aria-label="Pendente" />}
            <div className="min-w-0 flex-1">
              <p className={s.done ? 'text-muted-foreground text-sm font-medium line-through' : 'text-sm font-medium'}>{s.title}</p>
              {!s.done && <p className="text-muted-foreground text-xs">{s.hint}</p>}
            </div>
            {!s.done && <Button asChild size="sm" variant="outline"><Link to={s.to}>{s.cta}</Link></Button>}
          </li>
        ))}
      </ol>
      {needSample && (
        <div className="bg-accent flex items-center justify-between gap-3 rounded-lg p-3">
          <p className="text-accent-foreground text-xs">
            Quer experimentar antes? Crie um <strong>cliente de teste</strong>{canEdit && !hasItem ? <> e um <strong>item de exemplo</strong></> : null} para montar um orçamento sem digitar nada. Depois é só excluir.
          </p>
          <Button size="sm" onClick={createSamples} disabled={creating}><FlaskConical /> Criar dados de exemplo</Button>
        </div>
      )}
    </Card>
  )
}
