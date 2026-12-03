import { describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { ServicoHabitos } from '../src/servicos/ServicoHabitos.js'

const relogio = { hoje: () => '2026-10-20' }

function habito(sobrescrever = {}) {
  return {
    id: 'h1',
    nome: 'Meditar',
    tipo: 'comum',
    mes: '2026-10',
    arquivado: false,
    ...sobrescrever,
  }
}

function montar({ habitos = [], registros = [] } = {}) {
  const armazenamento = new ArmazenamentoEmMemoria({ habitos, registros })
  return { armazenamento, servico: new ServicoHabitos(armazenamento, relogio) }
}

describe('criar', () => {
  it('gera ids diferentes para hábitos diferentes', async () => {
    const { servico } = montar()
    const a = await servico.criar({ nome: 'Ler', tipo: 'comum' })
    const b = await servico.criar({ nome: 'Correr', tipo: 'comum' })
    expect(a.id).not.toBe(b.id)
  })

  it('recusa nome vazio ou só com espaços', async () => {
    const { servico } = montar()
    await expect(servico.criar({ nome: '', tipo: 'comum' })).rejects.toThrow(
      'Informe o nome do hábito.',
    )
    await expect(servico.criar({ nome: '   ', tipo: 'comum' })).rejects.toThrow(
      'Informe o nome do hábito.',
    )
  })

  it('aceita nome com 60 caracteres e recusa com 61', async () => {
    const { servico } = montar()
    await servico.criar({ nome: 'a'.repeat(60), tipo: 'comum' })
    await expect(
      servico.criar({ nome: 'b'.repeat(61), tipo: 'comum' }),
    ).rejects.toThrow('O nome deve ter até 60 caracteres.')
  })

  it('recusa tipo inválido', async () => {
    const { servico } = montar()
    await expect(servico.criar({ nome: 'Ler', tipo: 'diario' })).rejects.toThrow(
      'Tipo de hábito inválido.',
    )
  })

  it('permite reaproveitar o nome de um hábito arquivado', async () => {
    const { servico } = montar({ habitos: [habito({ arquivado: true })] })
    await servico.criar({ nome: 'Meditar', tipo: 'comum' })
    expect(await servico.listarAtivos()).toHaveLength(1)
  })

  it('recusa um segundo objetivo no mês e cita o objetivo atual', async () => {
    const { servico } = montar({ habitos: [habito({ tipo: 'objetivo' })] })
    await expect(
      servico.criar({ nome: 'Correr', tipo: 'objetivo' }),
    ).rejects.toThrow('Este mês já tem um objetivo: "Meditar".')
  })

  it('permite um hábito comum mesmo com objetivo no mês', async () => {
    const { servico } = montar({ habitos: [habito({ tipo: 'objetivo' })] })
    await servico.criar({ nome: 'Correr', tipo: 'comum' })
    expect(await servico.listarAtivos()).toHaveLength(2)
  })

  it('permite um objetivo quando o existente é de outro mês', async () => {
    const { servico } = montar({
      habitos: [habito({ tipo: 'objetivo', mes: '2026-09' })],
    })
    await servico.criar({ nome: 'Correr', tipo: 'objetivo' })
    expect(await servico.listarAtivos()).toHaveLength(2)
  })

  it('não grava nada quando a validação falha', async () => {
    const { servico, armazenamento } = montar({ habitos: [habito()] })
    await expect(
      servico.criar({ nome: 'Meditar', tipo: 'comum' }),
    ).rejects.toThrow()
    expect(await armazenamento.listarHabitos()).toEqual([habito()])
  })
})

describe('editar', () => {
  it('altera nome e tipo e mantém o id', async () => {
    const { servico, armazenamento } = montar({ habitos: [habito()] })
    await servico.editar('h1', { nome: ' Meditar 10 min ', tipo: 'objetivo' })
    expect((await armazenamento.listarHabitos())[0]).toEqual(
      habito({ nome: 'Meditar 10 min', tipo: 'objetivo' }),
    )
  })

  it('permite salvar mantendo o próprio nome', async () => {
    const { servico, armazenamento } = montar({ habitos: [habito()] })
    await servico.editar('h1', { nome: 'Meditar', tipo: 'objetivo' })
    expect((await armazenamento.listarHabitos())[0].tipo).toBe('objetivo')
  })

  it('recusa o nome de outro hábito ativo', async () => {
    const { servico } = montar({
      habitos: [
        habito({ id: 'h1', nome: 'Meditar' }),
        habito({ id: 'h2', nome: 'Correr' }),
      ],
    })
    await expect(
      servico.editar('h2', { nome: 'meditar', tipo: 'comum' }),
    ).rejects.toThrow('Já existe um hábito com esse nome.')
  })

  it('recusa virar objetivo se o mês já tem outro objetivo', async () => {
    const { servico } = montar({
      habitos: [
        habito({ id: 'h1', nome: 'Meditar', tipo: 'objetivo' }),
        habito({ id: 'h2', nome: 'Correr' }),
      ],
    })
    await expect(
      servico.editar('h2', { nome: 'Correr', tipo: 'objetivo' }),
    ).rejects.toThrow('Este mês já tem um objetivo: "Meditar".')
  })

  it('leva para o mês atual um hábito antigo que vira objetivo', async () => {
    const { servico, armazenamento } = montar({
      habitos: [habito({ mes: '2026-09' })],
    })
    await servico.editar('h1', { nome: 'Meditar', tipo: 'objetivo' })
    expect((await armazenamento.listarHabitos())[0]).toMatchObject({
      tipo: 'objetivo',
      mes: '2026-10',
    })
  })

  it('recusa um id que não existe', async () => {
    const { servico } = montar()
    await expect(
      servico.editar('nao-existe', { nome: 'Ler', tipo: 'comum' }),
    ).rejects.toThrow('Hábito não encontrado.')
  })
})

describe('arquivar', () => {
  it('tira o hábito dos ativos, mas mantém o dado salvo', async () => {
    const { servico, armazenamento } = montar({ habitos: [habito()] })
    await servico.arquivar('h1')
    expect(await servico.listarAtivos()).toHaveLength(0)
    const salvos = await armazenamento.listarHabitos()
    expect(salvos).toHaveLength(1)
    expect(salvos[0].arquivado).toBe(true)
  })

  it('arquiva só o hábito pedido', async () => {
    const { servico } = montar({
      habitos: [
        habito({ id: 'h1', nome: 'Meditar' }),
        habito({ id: 'h2', nome: 'Correr' }),
      ],
    })
    await servico.arquivar('h1')
    const ativos = await servico.listarAtivos()
    expect(ativos.map((h) => h.nome)).toEqual(['Correr'])
  })

  it('libera o objetivo do mês para outro hábito', async () => {
    const { servico } = montar({ habitos: [habito({ tipo: 'objetivo' })] })
    await servico.arquivar('h1')
    await servico.criar({ nome: 'Correr', tipo: 'objetivo' })
    const ativos = await servico.listarAtivos()
    expect(ativos.map((h) => h.nome)).toEqual(['Correr'])
  })

  it('recusa um id que não existe', async () => {
    const { servico } = montar()
    await expect(servico.arquivar('nao-existe')).rejects.toThrow(
      'Hábito não encontrado.',
    )
  })
})

describe('excluir', () => {
  it('apaga o hábito e os registros dele', async () => {
    const { servico, armazenamento } = montar({
      habitos: [habito({ id: 'h1' }), habito({ id: 'h2', nome: 'Correr' })],
      registros: [
        { data: '2026-10-15', habitoId: 'h1', feito: true },
        { data: '2026-10-15', habitoId: 'h2', feito: true },
      ],
    })
    await servico.excluir('h1')
    const estado = await armazenamento.exportarTudo()
    expect(estado.habitos.map((h) => h.id)).toEqual(['h2'])
    expect(estado.registros).toEqual([
      { data: '2026-10-15', habitoId: 'h2', feito: true },
    ])
  })

  it('libera o objetivo do mês', async () => {
    const { servico } = montar({ habitos: [habito({ tipo: 'objetivo' })] })
    await servico.excluir('h1')
    await servico.criar({ nome: 'Correr', tipo: 'objetivo' })
    expect(await servico.listarAtivos()).toHaveLength(1)
  })

  it('recusa um id que não existe', async () => {
    const { servico } = montar()
    await expect(servico.excluir('nao-existe')).rejects.toThrow(
      'Hábito não encontrado.',
    )
  })
})

describe('definirObjetivo', () => {
  it('troca o objetivo do mês e o anterior vira comum', async () => {
    const { servico, armazenamento } = montar({
      habitos: [
        habito({ id: 'h1', nome: 'Meditar', tipo: 'objetivo' }),
        habito({ id: 'h2', nome: 'Correr' }),
      ],
    })
    await servico.definirObjetivo('h2')
    const salvos = await armazenamento.listarHabitos()
    expect(salvos.map((h) => [h.id, h.tipo])).toEqual([
      ['h1', 'comum'],
      ['h2', 'objetivo'],
    ])
  })

  it('leva um hábito antigo para o mês atual', async () => {
    const { servico, armazenamento } = montar({
      habitos: [habito({ mes: '2026-09' })],
    })
    await servico.definirObjetivo('h1')
    expect((await armazenamento.listarHabitos())[0]).toMatchObject({
      tipo: 'objetivo',
      mes: '2026-10',
    })
  })

  it('não mexe em objetivos arquivados', async () => {
    const { servico, armazenamento } = montar({
      habitos: [
        habito({ id: 'h1', tipo: 'objetivo', arquivado: true }),
        habito({ id: 'h2', nome: 'Correr' }),
      ],
    })
    await servico.definirObjetivo('h2')
    expect((await armazenamento.listarHabitos())[0].tipo).toBe('objetivo')
  })

  it('mantém tudo igual se já é o objetivo do mês', async () => {
    const { servico, armazenamento } = montar({
      habitos: [habito({ tipo: 'objetivo' })],
    })
    await servico.definirObjetivo('h1')
    expect(await armazenamento.listarHabitos()).toEqual([
      habito({ tipo: 'objetivo' }),
    ])
  })

  it('recusa um id que não existe', async () => {
    const { servico } = montar()
    await expect(servico.definirObjetivo('nao-existe')).rejects.toThrow(
      'Hábito não encontrado.',
    )
  })
})