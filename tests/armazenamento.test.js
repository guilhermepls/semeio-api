import { describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'

class Espiao extends ArmazenamentoEmMemoria {
  alteracoes = 0
  async aoAlterar() {
    this.alteracoes += 1
  }
}

describe('ArmazenamentoEmMemoria (Template Method)', () => {
  it('chama aoAlterar após cada alteração', async () => {
    const a = new Espiao()
    await a.salvarHabitos([
      { id: '1', nome: 'Ler', tipo: 'comum', mes: '2026-11', arquivado: false },
    ])
    await a.salvarRegistro({ data: '2026-11-28', habitoId: '1', feito: true })
    await a.salvarDia({ data: '2026-11-28', momento: 'x', humor: 3 })
    await a.removerDia('2026-11-28')
    await a.removerHabito('1')
    await a.substituirTudo({})
    expect(a.alteracoes).toBe(6)
  })

  it('não chama aoAlterar em leituras nem em carregar', async () => {
    const a = new Espiao()
    a.carregar({ habitos: [] })
    await a.listarHabitos()
    await a.buscarHabito('x')
    await a.exportarTudo()
    expect(a.alteracoes).toBe(0)
  })
})