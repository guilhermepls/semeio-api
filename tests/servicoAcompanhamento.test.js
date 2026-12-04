import { describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { SequenciaObjetivoDoMes } from '../src/estrategias/SequenciaObjetivoDoMes.js'
import { ServicoAcompanhamento } from '../src/servicos/ServicoAcompanhamento.js'

const HOJE = '2026-10-20'

function montar({
  hoje = HOJE,
  habitos = [],
  registros = [],
  dias = [],
  estrategiaSequencia,
} = {}) {
  return new ServicoAcompanhamento(
    new ArmazenamentoEmMemoria({ habitos, registros, dias }),
    { hoje: () => hoje },
    estrategiaSequencia,
  )
}

const hab = (id, sobrescrever = {}) => ({
  id,
  nome: `Hábito ${id}`,
  tipo: 'comum',
  mes: '2026-10',
  arquivado: false,
  ...sobrescrever,
})

const completo = (data) => [
  { data, habitoId: 'a', feito: true },
  { data, habitoId: 'b', feito: true },
]

describe('sequenciaAtual', () => {
  const habitos = [hab('a'), hab('b')]

  it('devolve zero quando não há hábitos', async () => {
    const servico = montar({ registros: completo(HOJE) })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 0 })
  })

  it('conta hoje e os dias anteriores completos', async () => {
    const servico = montar({
      habitos,
      registros: [
        ...completo('2026-10-20'),
        ...completo('2026-10-19'),
        ...completo('2026-10-18'),
      ],
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 3 })
  })

  it('não quebra a sequência quando hoje ainda está em aberto', async () => {
    const servico = montar({
      habitos,
      registros: [
        { data: '2026-10-20', habitoId: 'a', feito: true },
        ...completo('2026-10-19'),
        ...completo('2026-10-18'),
      ],
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 2 })
  })

  it('para no primeiro dia incompleto', async () => {
    const servico = montar({
      habitos,
      registros: [
        ...completo('2026-10-20'),
        { data: '2026-10-19', habitoId: 'a', feito: true },
        ...completo('2026-10-18'),
      ],
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 1 })
  })

  it('ignora registros marcados como não feitos', async () => {
    const servico = montar({
      habitos,
      registros: [
        { data: '2026-10-19', habitoId: 'a', feito: true },
        { data: '2026-10-19', habitoId: 'b', feito: false },
      ],
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 0 })
  })

  it('atravessa a virada de mês', async () => {
    const servico = montar({
      hoje: '2026-11-01',
      habitos,
      registros: [
        ...completo('2026-11-01'),
        ...completo('2026-10-31'),
        ...completo('2026-10-30'),
      ],
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 3 })
  })

  it('permite trocar o critério de sequência com SequenciaObjetivoDoMes', async () => {
    const servico = montar({
      habitos: [hab('a'), hab('obj', { tipo: 'objetivo' })],
      registros: [
        { data: '2026-10-20', habitoId: 'obj', feito: true },
        { data: '2026-10-19', habitoId: 'obj', feito: true },
      ],
      estrategiaSequencia: new SequenciaObjetivoDoMes(),
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 2 })
  })

  it('devolve zero com SequenciaObjetivoDoMes quando não há objetivo ativo no mês', async () => {
    const servico = montar({
      habitos: [hab('a')],
      registros: [{ data: '2026-10-20', habitoId: 'a', feito: true }],
      estrategiaSequencia: new SequenciaObjetivoDoMes(),
    })
    expect(await servico.sequenciaAtual()).toEqual({ sequencia: 0 })
  })
})

describe('obterMes', () => {
  it('gera todos os dias do mês', async () => {
    const dias = await montar().obterMes('2026-10')
    expect(dias).toHaveLength(31)
    expect(dias[0].data).toBe('2026-10-01')
    expect(dias[30].data).toBe('2026-10-31')
  })

  it('calcula previstos, cumpridos, humor e objetivo por dia', async () => {
    const servico = montar({
      habitos: [hab('h1'), hab('obj', { tipo: 'objetivo' })],
      registros: [
        { data: '2026-10-01', habitoId: 'h1', feito: true },
        { data: '2026-10-01', habitoId: 'obj', feito: true },
      ],
      dias: [{ data: '2026-10-01', momento: 'Ótimo dia', humor: 5 }],
    })
    const dias = await servico.obterMes('2026-10')

    expect(dias[0]).toEqual({
      data: '2026-10-01',
      previstos: 2,
      cumpridos: 2,
      taxa: 1,
      humor: 5,
      objetivoCumprido: true,
    })
    expect(dias[1]).toEqual({
      data: '2026-10-02',
      previstos: 2,
      cumpridos: 0,
      taxa: 0,
      humor: null,
      objetivoCumprido: false,
    })
  })

  it('não prevê o objetivo de outro mês', async () => {
    const servico = montar({
      habitos: [hab('h1'), hab('obj', { tipo: 'objetivo', mes: '2026-11' })],
    })
    const dias = await servico.obterMes('2026-10')
    expect(dias[0].previstos).toBe(1)
    expect(dias[0].objetivoCumprido).toBeNull()
  })

  it('ignora hábitos arquivados', async () => {
    const servico = montar({
      habitos: [hab('h1'), hab('h2', { arquivado: true })],
    })
    expect((await servico.obterMes('2026-10'))[0].previstos).toBe(1)
  })

  it('recusa mês inválido', async () => {
    const servico = montar()
    for (const mes of [undefined, '', 'abc', '2026-13']) {
      await expect(servico.obterMes(mes)).rejects.toThrow(
        'Mês inválido. Use o formato AAAA-MM.',
      )
    }
  })
})