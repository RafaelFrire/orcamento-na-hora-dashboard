import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Field, Select, Textarea } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { focusFirstInvalid, installFormFocus } from '@/lib/focus-invalid'

describe('Field', () => {
  it('marca o controle como inválido e liga a mensagem de erro', () => {
    render(
      <Field label="Nome" htmlFor="n" error="Informe o nome." required>
        <Input id="n" />
      </Field>,
    )
    const input = screen.getByLabelText('Nome')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-required', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'n-error')
    expect(screen.getByRole('alert')).toHaveTextContent('Informe o nome.')
  })

  it('sem erro o controle não fica inválido', () => {
    render(
      <Field label="Nome" htmlFor="n">
        <Input id="n" />
      </Field>,
    )
    expect(screen.getByLabelText('Nome')).not.toHaveAttribute('aria-invalid')
  })

  it('vale também para select e textarea', () => {
    render(
      <>
        <Field label="Tipo" htmlFor="s" error="Escolha.">
          <Select id="s" />
        </Field>
        <Field label="Motivo" htmlFor="t" error="Explique.">
          <Textarea id="t" />
        </Field>
      </>,
    )
    expect(screen.getByLabelText('Tipo')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('Motivo')).toHaveAttribute('aria-invalid', 'true')
  })
})

describe('foco no primeiro campo inválido', () => {
  it('ao enviar o formulário, foca o primeiro inválido', () => {
    vi.useFakeTimers()
    installFormFocus()
    render(
      <form onSubmit={(e) => e.preventDefault()}>
        <Input aria-label="ok" />
        <Input aria-label="errado" aria-invalid />
        <Input aria-label="outro" aria-invalid />
        <button type="submit">Enviar</button>
      </form>,
    )
    fireEvent.click(screen.getByText('Enviar'))
    vi.runAllTimers()
    expect(screen.getByLabelText('errado')).toHaveFocus()
    vi.useRealTimers()
  })

  it('focusFirstInvalid não quebra quando não há erro', () => {
    vi.useFakeTimers()
    render(<Input aria-label="ok" />)
    expect(() => {
      focusFirstInvalid()
      vi.runAllTimers()
    }).not.toThrow()
    vi.useRealTimers()
  })
})
