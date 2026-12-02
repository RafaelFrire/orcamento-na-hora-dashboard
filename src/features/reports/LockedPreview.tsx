import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatCurrency } from '@/lib/format'

/** Plano sem relatórios avançados: a tela com dados fictícios desfocados e a oferta de upgrade por cima. */
export function LockedPreview({ children, planLabel, expired, priceCents }: { children: ReactNode; planLabel: string | null; expired: boolean; priceCents: number | null }) {
  return (
    <div className="relative">
      <div aria-hidden inert className="pointer-events-none max-h-[calc(100vh-14rem)] overflow-hidden blur-md select-none" data-testid="reports-preview">
        {children}
      </div>
      <div className="from-background/10 to-background absolute inset-0 flex items-start justify-center bg-gradient-to-b px-4 pt-16">
        <Card role="region" aria-label="Relatórios avançados" className="max-w-md items-center gap-3 p-8 text-center shadow-xl">
          <span className="bg-accent text-primary flex size-12 items-center justify-center rounded-full">
            <Lock className="size-6" />
          </span>
          <h2 className="text-xl font-semibold">{expired ? 'Reative seu plano para ver os relatórios' : 'Relatórios avançados são do plano Business'}</h2>
          <p className="text-muted-foreground text-sm">
            Taxa de desistência, clientes recorrentes, funil de vendas, desempenho da equipe e muito mais, para enxergar o negócio como um todo.
          </p>
          {priceCents !== null && (
            <p className="text-sm">
              <span className="text-2xl font-semibold">{formatCurrency(priceCents / 100)}</span>
              <span className="text-muted-foreground">/mês</span>
            </p>
          )}
          <Button asChild size="lg" className="mt-1 w-full">
            <Link to="/planos">{expired ? 'Ver planos' : 'Fazer upgrade para o Business'}</Link>
          </Button>
          <p className="text-muted-foreground text-xs">{planLabel ? `Seu plano atual: ${planLabel}. ` : ''}Válido apenas no plano Business.</p>
        </Card>
      </div>
    </div>
  )
}
