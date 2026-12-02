import { AlertCircle } from 'lucide-react'
import * as React from 'react'

import { cn } from '@/lib/utils'

const field =
  'border-input bg-card placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-destructive/20 w-full rounded-md border px-3 text-sm outline-none transition-shadow focus-visible:ring-[3px] disabled:opacity-50 aria-invalid:ring-[3px]'

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return <label className={cn('mb-1.5 block text-sm font-medium', className)} {...props} />
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return <textarea className={cn(field, 'min-h-20 py-2', className)} {...props} />
}

export function Select({ className, ...props }: React.ComponentProps<'select'>) {
  return <select className={cn(field, 'h-9 pr-8', className)} {...props} />
}

/**
 * Rótulo + controle + mensagem de erro. Com `error`, o controle (o filho cujo `id` é `htmlFor`)
 * ganha borda vermelha e `aria-invalid`; com `required`, o rótulo mostra o asterisco.
 */
export function Field({
  label,
  htmlFor,
  error,
  required,
  children,
  className,
}: {
  label: string
  htmlFor?: string
  error?: string
  required?: boolean
  children: React.ReactNode
  className?: string
}) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined
  const controls = React.Children.map(children, (child) => {
    if (!htmlFor || !React.isValidElement<Record<string, unknown>>(child) || child.props.id !== htmlFor) return child
    return React.cloneElement(child, {
      ...(error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}),
      ...(required ? { 'aria-required': true } : {}),
    })
  })

  return (
    <div className={className}>
      {/* O asterisco vem do CSS: não entra no texto do rótulo (leitores de tela usam aria-required). */}
      <Label htmlFor={htmlFor} className={required ? "after:text-destructive after:content-['_*']" : undefined}>
        {label}
      </Label>
      {controls}
      {error && (
        <p id={errorId} role="alert" className="text-destructive mt-1 flex items-start gap-1 text-xs">
          <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
