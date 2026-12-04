import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { criarApp } from '../src/app.js'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { SequenciaObjetivoDoMes } from '../src/estrategias/SequenciaObjetivoDoMes.js'
import { BarramentoEventos } from '../src/eventos/BarramentoEventos.js'

describe('API', () => {
  let servidor
  let base
  const eventosRecebidos = []

  beforeAll(async () => {
    const eventos = new BarramentoEventos()
    const observador = {
      atualizar: (evento, dados) => eventosRecebidos.push({ evento, dados }),
    }
    for (const nome of ['habito.criado', 'registro.marcado']) {
      eventos.inscrever(nome, observador)
    }

    const app = criarApp({
      armazenamento: new ArmazenamentoEmMemoria(),
      relogio: { hoje: () => '2026-11-28' },
      origemPermitida: '*',
      eventos,
    })
    await new Promise((pronto) => {
      servidor = app.listen(0, pronto)
    })
    base = `http://localhost:${servidor.address().port}/api`
  })

  afterAll(() => servidor.close())

  async function chamar(metodo, caminho, corpo) {
    const resposta = await fetch(`${base}${caminho}`, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    })
    return {
      status: resposta.status,
      corpo: resposta.status === 204 ? null : await resposta.json(),
    }
  }

  it('fluxo: criar, marcar, acompanhar e sequência', async () => {
    const criado = await chamar('POST', '/habitos', { nome: 'Ler', tipo: 'objetivo' })
    expect(criado.status).toBe(201)

    const marcado = await chamar('PUT', `/registros/2026-11-28/${criado.corpo.id}`, {
      feito: true,
    })
    expect(marcado.status).toBe(200)

    const mes = await chamar('GET', '/acompanhamento?mes=2026-11')
    const dia = mes.corpo.find((d) => d.data === '2026-11-28')
    expect(dia).toMatchObject({ previstos: 1, cumpridos: 1, objetivoCumprido: true })

    const sequencia = await chamar('GET', '/progresso/sequencia')
    expect(sequencia.corpo).toEqual({ sequencia: 1 })
  })

  it('salva e apaga o registro do dia', async () => {
    const salvo = await chamar('PUT', '/dias/2026-11-27', { momento: 'Boa caminhada', humor: 4 })
    expect(salvo.status).toBe(200)
    expect((await chamar('GET', '/dias/2026-11-27')).corpo.humor).toBe(4)

    await chamar('PUT', '/dias/2026-11-27', { momento: '', humor: null })
    expect((await chamar('GET', '/dias/2026-11-27')).corpo).toEqual({
      data: '2026-11-27',
      momento: '',
      humor: null,
    })
  })

  it('rejeita dia futuro (422) e hábito inexistente (404)', async () => {
    expect((await chamar('PUT', '/registros/2026-12-01/x', { feito: true })).status).toBe(422)
    expect((await chamar('PUT', '/registros/2026-11-28/inexistente', { feito: true })).status).toBe(404)
  })

  it('notifica observadores via barramento injetado em criarApp', async () => {
    const antes = eventosRecebidos.length
    const criado = await chamar('POST', '/habitos', { nome: 'Caminhar', tipo: 'comum' })
    expect(criado.status).toBe(201)

    const marcado = await chamar('PUT', `/registros/2026-11-28/${criado.corpo.id}`, {
      feito: true,
    })
    expect(marcado.status).toBe(200)

    const invalido = await chamar('POST', '/habitos', { nome: '', tipo: 'comum' })
    expect(invalido.status).toBe(422)

    expect(eventosRecebidos.slice(antes)).toEqual([
      { evento: 'habito.criado', dados: criado.corpo },
      { evento: 'registro.marcado', dados: marcado.corpo },
    ])
  })

  it('usa a estrategiaSequencia injetada em criarApp', async () => {
    const appAlternativo = criarApp({
      armazenamento: new ArmazenamentoEmMemoria(),
      relogio: { hoje: () => '2026-11-28' },
      origemPermitida: '*',
      estrategiaSequencia: new SequenciaObjetivoDoMes(),
    })
    let servidorAlt
    await new Promise((pronto) => {
      servidorAlt = appAlternativo.listen(0, pronto)
    })

    try {
      const baseAlt = `http://localhost:${servidorAlt.address().port}/api`
      const pedir = async (metodo, caminho, corpo) => {
        const resposta = await fetch(`${baseAlt}${caminho}`, {
          method: metodo,
          headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
          body: corpo ? JSON.stringify(corpo) : undefined,
        })
        return resposta.json()
      }

      await pedir('POST', '/habitos', { nome: 'Caminhar', tipo: 'comum' })
      const objetivo = await pedir('POST', '/habitos', { nome: 'Estudar', tipo: 'objetivo' })
      await pedir('PUT', `/registros/2026-11-28/${objetivo.id}`, { feito: true })

      expect(await pedir('GET', '/progresso/sequencia')).toEqual({ sequencia: 1 })
    } finally {
      servidorAlt.close()
    }
  })
})