import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { DateTimePicker } from './date-time-picker'

function Harness({ initial = '' }: { initial?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <DateTimePicker id="d" value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
    </>
  )
}

describe('DateTimePicker', () => {
  it('mostra a data escolhida e mantém o horário ao trocar o dia', async () => {
    render(<Harness initial="2026-12-05T10:30" />)
    expect(screen.getByRole('button', { name: /05\/12\/2026/ })).toBeInTheDocument()
    expect(screen.getByLabelText('Horário')).toHaveValue('10:30')
    await userEvent.click(screen.getByRole('button', { name: /05\/12\/2026/ }))
    await userEvent.click(screen.getByRole('button', { name: '12/12/2026' }))
    expect(screen.getByTestId('value')).toHaveTextContent('2026-12-12T10:30')
  })

  it('sem data o horário fica desabilitado; ao escolher o dia assume 09:00', async () => {
    render(<Harness />)
    expect(screen.getByLabelText('Horário')).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: /Escolha a data/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Hoje' }))
    expect(screen.getByTestId('value').textContent).toMatch(/^\d{4}-\d{2}-\d{2}T09:00$/)
  })
})
