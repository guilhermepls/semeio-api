import { beforeEach, describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { BarramentoEventos } from '../src/eventos/BarramentoEventos.js'
import { ServicoHabitos } from '../src/servicos/ServicoHabitos.js'

const relogio = { hoje: () => '2026-11-28' }

describe('ServicoHabitos', () => {
  let servico

  beforeEach(() => {
    servico = new ServicoHabitos(new ArmazenamentoEmMemoria(), relogio)
  })

  it('cria hábito no mês atual e remove espaços do nome', async () => {
    const habito = await servico.criar({ nome: '  Ler  ', tipo: 'comum' })
    expect(habito).toMatchObject({
      nome: 'Ler',
      tipo: 'comum',
      mes: '2026-11',
      arquivado: false,
    })
  })

  it('rejeita nome duplicado ignorando maiúsculas', async () => {
    await servico.criar({ nome: 'Ler', tipo: 'comum' })
    await expect(servico.criar({ nome: 'ler', tipo: 'comum' })).rejects.toMatchObject({
      status: 409,
    })
  })

  it('aceita só um objetivo por mês', async () => {
    await servico.criar({ nome: 'A', tipo: 'objetivo' })
    await expect(servico.criar({ nome: 'B', tipo: 'objetivo' })).rejects.toMatchObject({
      status: 409,
    })
  })

  it('definirObjetivo rebaixa o objetivo anterior', async () => {
    const a = await servico.criar({ nome: 'A', tipo: 'objetivo' })
    const b = await servico.criar({ nome: 'B', tipo: 'comum' })
    await servico.definirObjetivo(b.id)

    const ativos = await servico.listarAtivos()
    expect(ativos.find((h) => h.id === a.id).tipo).toBe('comum')
    expect(ativos.find((h) => h.id === b.id).tipo).toBe('objetivo')
  })

  it('valida nome e tipo', async () => {
    await expect(servico.criar({ nome: '', tipo: 'comum' })).rejects.toMatchObject({
      status: 422,
    })
    await expect(servico.criar({ nome: 'X', tipo: 'qualquer' })).rejects.toMatchObject({
      status: 422,
    })
  })

  it('arquivado some da lista e libera o nome', async () => {
    const a = await servico.criar({ nome: 'A', tipo: 'comum' })
    await servico.arquivar(a.id)
    expect(await servico.listarAtivos()).toHaveLength(0)
    await expect(servico.criar({ nome: 'A', tipo: 'comum' })).resolves.toBeTruthy()
  })

  it('notifica eventos ao criar, editar, promover, arquivar e excluir', async () => {
    const eventos = new BarramentoEventos()
    const recebidos = []
    const observador = { atualizar: (evento, dados) => recebidos.push({ evento, dados }) }
    for (const nome of [
      'habito.criado',
      'habito.editado',
      'habito.objetivoDefinido',
      'habito.arquivado',
      'habito.excluido',
    ]) {
      eventos.inscrever(nome, observador)
    }

    const comEventos = new ServicoHabitos(new ArmazenamentoEmMemoria(), relogio, eventos)
    const criado = await comEventos.criar({ nome: 'Ler', tipo: 'comum' })
    const editado = await comEventos.editar(criado.id, { nome: 'Ler livros', tipo: 'comum' })
    const promovido = await comEventos.definirObjetivo(criado.id)
    await comEventos.arquivar(criado.id)
    await comEventos.excluir(criado.id)

    expect(recebidos).toEqual([
      { evento: 'habito.criado', dados: criado },
      { evento: 'habito.editado', dados: editado },
      { evento: 'habito.objetivoDefinido', dados: promovido },
      { evento: 'habito.arquivado', dados: { id: criado.id } },
      { evento: 'habito.excluido', dados: { id: criado.id } },
    ])
  })

  it('não notifica eventos quando a operação falha por validação ou conflito', async () => {
    const eventos = new BarramentoEventos()
    const recebidos = []
    eventos.inscrever('habito.criado', {
      atualizar: (evento, dados) => recebidos.push({ evento, dados }),
    })

    const comEventos = new ServicoHabitos(new ArmazenamentoEmMemoria(), relogio, eventos)
    await expect(comEventos.criar({ nome: '', tipo: 'comum' })).rejects.toMatchObject({
      status: 422,
    })
    expect(recebidos).toHaveLength(0)
  })
})