import { describe, expect, it } from 'vitest'
import { Habito } from '../src/dominio/Habito.js'
import { EstrategiaSequencia } from '../src/estrategias/EstrategiaSequencia.js'
import { SequenciaDiaCompleto } from '../src/estrategias/SequenciaDiaCompleto.js'
import { SequenciaObjetivoDoMes } from '../src/estrategias/SequenciaObjetivoDoMes.js'

const criarHabito = (id, tipo = 'comum', mes = '2026-10') =>
  Habito.reconstruir({ id, nome: `Hábito ${id}`, tipo, mes, arquivado: false })

describe('EstrategiaSequencia', () => {
  it('exige implementação de diaValido() na subclasse', () => {
    const estrategia = new EstrategiaSequencia()
    expect(() => estrategia.diaValido('2026-10-20', [], new Set())).toThrow(
      'diaValido() não foi implementado.',
    )
  })
})

describe('SequenciaDiaCompleto', () => {
  const estrategia = new SequenciaDiaCompleto()
  const ativos = [criarHabito('a'), criarHabito('b')]

  it('valida o dia apenas quando todos os hábitos ativos foram cumpridos', () => {
    expect(estrategia).toBeInstanceOf(EstrategiaSequencia)
    expect(estrategia.diaValido('2026-10-20', ativos, new Set(['a', 'b']))).toBe(true)
    expect(estrategia.diaValido('2026-10-20', ativos, new Set(['a']))).toBe(false)
  })

  it('retorna falso sem registros ou sem hábitos ativos', () => {
    expect(estrategia.diaValido('2026-10-20', ativos, undefined)).toBe(false)
    expect(estrategia.diaValido('2026-10-20', [], new Set(['a']))).toBe(false)
  })
})

describe('SequenciaObjetivoDoMes', () => {
  const estrategia = new SequenciaObjetivoDoMes()

  it('valida o dia quando o objetivo do mês foi cumprido mesmo sem os comuns', () => {
    const ativos = [criarHabito('comum', 'comum'), criarHabito('obj', 'objetivo', '2026-10')]
    expect(estrategia).toBeInstanceOf(EstrategiaSequencia)
    expect(estrategia.diaValido('2026-10-20', ativos, new Set(['obj']))).toBe(true)
  })

  it('rejeita quando apenas hábitos comuns foram cumpridos', () => {
    const ativos = [criarHabito('comum', 'comum'), criarHabito('obj', 'objetivo', '2026-10')]
    expect(estrategia.diaValido('2026-10-20', ativos, new Set(['comum']))).toBe(false)
  })

  it('rejeita quando não há objetivo ativo no mês da data ou sem registros', () => {
    const outroMes = [criarHabito('obj', 'objetivo', '2026-09')]
    expect(estrategia.diaValido('2026-10-20', outroMes, new Set(['obj']))).toBe(false)
    expect(estrategia.diaValido('2026-10-20', [criarHabito('a')], new Set(['a']))).toBe(false)
    expect(estrategia.diaValido('2026-10-20', outroMes, undefined)).toBe(false)
  })
})
