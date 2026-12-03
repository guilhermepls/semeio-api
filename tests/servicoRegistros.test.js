import { describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { ValidadorDeData } from '../src/dominio/ValidadorDeData.js'
import { BarramentoEventos } from '../src/eventos/BarramentoEventos.js'
import { ServicoRegistros } from '../src/servicos/ServicoRegistros.js'

const relogio = { hoje: () => '2026-10-20' }
const DIA = '2026-10-15'
const OUTRO_DIA = '2026-10-16'

function montar(eventos = null) {
  const armazenamento = new ArmazenamentoEmMemoria({
    habitos: [
      { id: 'h1', nome: 'Ler', tipo: 'comum', mes: '2026-10', arquivado: false },
      { id: 'h2', nome: 'Correr', tipo: 'comum', mes: '2026-10', arquivado: false },
      { id: 'h3', nome: 'Antigo', tipo: 'comum', mes: '2026-10', arquivado: true },
    ],
  })
  return new ServicoRegistros(armazenamento, new ValidadorDeData(relogio), eventos)
}

describe('marcar', () => {
  it('registra o hábito como feito no dia', async () => {
    const servico = montar()
    await servico.marcar(DIA, 'h1', true)
    expect(await servico.listarDoDia(DIA)).toEqual([
      { data: DIA, habitoId: 'h1', feito: true },
    ])
  })

  it('atualiza o registro em vez de duplicar', async () => {
    const servico = montar()
    await servico.marcar(DIA, 'h1', true)
    await servico.marcar(DIA, 'h1', false)
    const registros = await servico.listarDoDia(DIA)
    expect(registros).toHaveLength(1)
    expect(registros[0].feito).toBe(false)
  })

  it('mantém dias e hábitos separados', async () => {
    const servico = montar()
    await servico.marcar(DIA, 'h1', true)
    await servico.marcar(DIA, 'h2', true)
    await servico.marcar(OUTRO_DIA, 'h1', true)
    expect(await servico.listarDoDia(DIA)).toHaveLength(2)
    expect(await servico.listarDoDia(OUTRO_DIA)).toHaveLength(1)
  })

  it('aceita o primeiro dia do mês e o dia de hoje', async () => {
    const servico = montar()
    await servico.marcar('2026-10-01', 'h1', true)
    await servico.marcar('2026-10-20', 'h1', true)
    expect(await servico.listarDoDia('2026-10-01')).toHaveLength(1)
    expect(await servico.listarDoDia('2026-10-20')).toHaveLength(1)
  })

  it('recusa dia futuro', async () => {
    const servico = montar()
    await expect(servico.marcar('2026-10-21', 'h1', true)).rejects.toThrow(
      'Não é possível marcar um dia futuro.',
    )
  })

  it('aceita um dia do mês anterior', async () => {
    const servico = montar()
    await servico.marcar('2026-09-30', 'h1', true)
    expect(await servico.listarDoDia('2026-09-30')).toHaveLength(1)
  })

  it('recusa um dia fora dos últimos 365 dias', async () => {
    const servico = montar()
    await expect(servico.marcar('2025-10-19', 'h1', true)).rejects.toThrow(
      'Só é possível consultar e editar os últimos 365 dias.',
    )
  })

  it('recusa data em formato inválido', async () => {
    const servico = montar()
    await expect(servico.marcar('15/10/2026', 'h1', true)).rejects.toThrow(
      'Data inválida.',
    )
  })

  it('recusa "feito" que não seja verdadeiro ou falso', async () => {
    const servico = montar()
    await expect(servico.marcar(DIA, 'h1', 'sim')).rejects.toThrow(
      'O campo "feito" deve ser verdadeiro ou falso.',
    )
  })

  it('recusa hábito inexistente ou arquivado', async () => {
    const servico = montar()
    await expect(servico.marcar(DIA, 'nao-existe', true)).rejects.toThrow(
      'Hábito não encontrado.',
    )
    await expect(servico.marcar(DIA, 'h3', true)).rejects.toThrow(
      'Hábito não encontrado.',
    )
  })

  it('notifica evento "registro.marcado" ao salvar com sucesso', async () => {
    const eventos = new BarramentoEventos()
    const recebidos = []
    eventos.inscrever('registro.marcado', {
      atualizar: (evento, dados) => recebidos.push({ evento, dados }),
    })

    const servico = montar(eventos)
    await servico.marcar(DIA, 'h1', true)

    expect(recebidos).toEqual([
      { evento: 'registro.marcado', dados: { data: DIA, habitoId: 'h1', feito: true } },
    ])
  })

  it('não notifica evento quando a marcação falha', async () => {
    const eventos = new BarramentoEventos()
    const recebidos = []
    eventos.inscrever('registro.marcado', {
      atualizar: (evento, dados) => recebidos.push({ evento, dados }),
    })

    const servico = montar(eventos)
    await expect(servico.marcar('2026-10-21', 'h1', true)).rejects.toMatchObject({
      status: 422,
    })
    await expect(servico.marcar(DIA, 'h3', true)).rejects.toMatchObject({
      status: 404,
    })
    expect(recebidos).toHaveLength(0)
  })
})

describe('listarDoDia', () => {
  it('recusa data inválida', async () => {
    const servico = montar()
    await expect(servico.listarDoDia('amanhã')).rejects.toThrow('Data inválida.')
  })
})