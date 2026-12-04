import { Plus, Star } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

import { categories } from '../constants'
import type { DocumentConfigApi } from '../useDocumentConfig'
import type { TemplateCategory } from '../types'
import { TemplateCard } from './TemplateCard'

export function TemplateLibrary({ api }: { api: DocumentConfigApi }) {
  const { config, select, setDefault, duplicate, remove, createCustom, createQuote } = api
  const [filter, setFilter] = useState<TemplateCategory | 'all'>('all')
  const [toDelete, setToDelete] = useState<string | null>(null)

  const visible = categories.filter((c) => filter === 'all' || c.key === filter)

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground bg-muted/50 rounded-lg border px-3 py-2 text-xs">
        <Star className="inline size-3 fill-current" /> O documento marcado com a estrela é o <strong className="text-foreground font-medium">único em uso</strong>: é ele que sai em todo orçamento novo. Pode ser um orçamento ou um contrato. Depois de escolher, clique em salvar.
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filtrar por categoria" className="flex flex-wrap gap-1.5">
          {[{ key: 'all' as const, label: 'Todos' }, ...categories.map((c) => ({ key: c.key, label: c.label }))].map((c) => (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={filter === c.key}
              onClick={() => setFilter(c.key)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                filter === c.key ? 'bg-foreground text-background border-foreground' : 'hover:bg-accent text-muted-foreground',
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {visible.map((cat) => {
        const list = config.templates.filter((t) => t.category === cat.key)
        return (
          <section key={cat.key} aria-label={cat.label}>
            <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold">{cat.label}</h3>
                <p className="text-muted-foreground text-xs">{cat.description}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => (cat.key === 'orcamento' ? createQuote() : createCustom(cat.key))}>
                <Plus /> {cat.key === 'orcamento' ? 'Novo orçamento' : 'Novo documento'}
              </Button>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
              {list.map((t) => (
                <TemplateCard
                  key={t.id}
                  template={t}
                  branding={config.branding}
                  selected={config.selectedId === t.id}
                  isDefault={config.defaults.documento === t.id}
                  onSelect={() => select(t.id)}
                  onSetDefault={() => setDefault(t.id)}
                  onDuplicate={() => duplicate(t.id)}
                  onDelete={() => setToDelete(t.id)}
                />
              ))}
            </div>
          </section>
        )
      })}

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Excluir modelo?"
        description="O modelo será removido ao salvar as alterações."
        onConfirm={() => toDelete && remove(toDelete)}
      />
    </div>
  )
}
