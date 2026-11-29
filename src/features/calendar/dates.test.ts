import { describe, expect, it } from 'vitest'

import { windowFrom, relativeDayLabel, addMonths, dayKey, localInputToIso, periodTitle, rangeFor, shift, startOfWeek, timeLabel, visibleDays } from './dates'

describe('datas do calendário', () => {
  it('usa o dia de São Paulo, não o UTC', () => {
    // 01h UTC de 29/11 ainda é 22h de 28/11 em São Paulo.
    expect(dayKey('2026-11-29T01:00:00.000Z')).toBe('2026-11-28')
    expect(timeLabel('2026-11-29T01:00:00.000Z')).toBe('22:00')
  })

  it('semana começa no domingo', () => {
    expect(startOfWeek('2026-11-28')).toBe('2026-11-22') // sábado
    expect(startOfWeek('2026-11-22')).toBe('2026-11-22')
  })

  it('grade do mês cobre semanas completas', () => {
    const days = visibleDays('month', '2026-11-15')
    expect(days[0]).toBe('2026-11-01') // novembro/2026 começa num domingo
    expect(days).toHaveLength(35)
    expect(days[34]).toBe('2026-12-05')
    expect(visibleDays('month', '2026-02-10')).toHaveLength(28)
    expect(visibleDays('month', '2026-08-10')).toHaveLength(42)
  })

  it('janela enviada à API é [início, fim) em São Paulo', () => {
    expect(rangeFor('day', '2026-11-28')).toEqual({ from: '2026-11-28T00:00:00-03:00', to: '2026-11-29T00:00:00-03:00' })
    expect(rangeFor('week', '2026-11-28')).toEqual({ from: '2026-11-22T00:00:00-03:00', to: '2026-11-29T00:00:00-03:00' })
  })

  it('navega por dia, semana e mês', () => {
    expect(shift('day', '2026-11-30', 1)).toBe('2026-12-01')
    expect(shift('week', '2026-11-28', -1)).toBe('2026-11-21')
    expect(shift('month', '2026-12-31', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-01')
  })

  it('títulos legíveis', () => {
    expect(periodTitle('month', '2026-11-28')).toBe('Novembro de 2026')
    expect(periodTitle('day', '2026-11-28')).toMatch(/^Sábado, 28 de novembro de 2026$/)
    expect(periodTitle('week', '2026-11-28')).toBe('22 – 28 de nov de 2026')
  })

  it('janela a partir de hoje e rótulo relativo', () => {
    expect(windowFrom('2026-11-28', 7)).toEqual({ from: '2026-11-28T00:00:00-03:00', to: '2026-12-05T00:00:00-03:00' })
    expect(relativeDayLabel('2026-11-28', '2026-11-28')).toBe('Hoje')
    expect(relativeDayLabel('2026-11-29', '2026-11-28')).toBe('Amanhã')
    expect(relativeDayLabel('2026-12-01', '2026-11-28')).toBe('Ter, 01/12')
  })

  it('converte o campo de data para ISO com fuso', () => {
    expect(localInputToIso('2026-11-30T09:00')).toBe('2026-11-30T09:00:00-03:00')
  })
})
