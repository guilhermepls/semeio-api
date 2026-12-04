import { describe, expect, it } from 'vitest'
import { ArmazenamentoComLog } from '../src/armazenamento/ArmazenamentoComLog.js'
import { ArmazenamentoDecorator } from '../src/armazenamento/ArmazenamentoDecorator.js'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import {
  ArmazenamentoSomenteLeitura,
  ErroSomenteLeitura,
} from '../src/armazenamento/ArmazenamentoSomenteLeitura.js'

const habito = { id: '1', nome: 'Ler', tipo: 'comum', mes: '2026-11', arquivado: false }

function loggerFalso() {
  const linhas = { info: [], error: [] }
  return {
    linhas,
    info: (msg) => linhas.info.push(msg),
    error: (msg) => linhas.error.push(msg),
  }
}

describe('ArmazenamentoDecorator', () => {
  it('repassa as chamadas para o componente', async () => {
    const base = new ArmazenamentoEmMemoria({ habitos: [habito] })
    const decorado = new ArmazenamentoDecorator(base)

    expect(await decorado.buscarHabito('1')).toEqual(habito)

    await decorado.salvarDia({ data: '2026-11-28', momento: 'x', humor: 3 })
    expect(await base.buscarDia('2026-11-28')).toMatchObject({ humor: 3 })
  })

  it('recusa componente inválido', () => {
    expect(() => new ArmazenamentoDecorator({})).toThrow(TypeError)
    expect(() => new ArmazenamentoDecorator()).toThrow(TypeError)
  })
})

describe('ArmazenamentoComLog', () => {
  it('registra a operação sem alterar o resultado', async () => {
    const logger = loggerFalso()
    const base = new ArmazenamentoEmMemoria({ habitos: [habito] })
    const comLog = new ArmazenamentoComLog(base, logger)

    expect(await comLog.listarHabitos()).toEqual(await base.listarHabitos())
    expect(logger.linhas.info).toHaveLength(1)
    expect(logger.linhas.info[0]).toMatch(/^\[armazenamento\] listarHabitos ok \(\d+(\.\d+)? ms\)$/)
    expect(logger.linhas.error).toHaveLength(0)
  })
})

describe('ArmazenamentoSomenteLeitura', () => {
  it('permite leituras', async () => {
    const leitura = new ArmazenamentoSomenteLeitura(
      new ArmazenamentoEmMemoria({ habitos: [habito] }),
    )
    expect(await leitura.listarHabitos()).toEqual([habito])
    expect(await leitura.exportarTudo()).toMatchObject({ habitos: [habito] })
  })

  it('rejeita escritas com 503 sem alterar os dados', async () => {
    const base = new ArmazenamentoEmMemoria({ habitos: [habito] })
    const leitura = new ArmazenamentoSomenteLeitura(base)
    const antes = await base.exportarTudo()

    const escritas = [
      () => leitura.salvarHabitos([{ ...habito, id: '2' }]),
      () => leitura.removerHabito('1'),
      () => leitura.salvarRegistro({ data: '2026-11-28', habitoId: '1', feito: true }),
      () => leitura.salvarDia({ data: '2026-11-28', momento: 'x', humor: 3 }),
      () => leitura.removerDia('2026-11-28'),
      () => leitura.substituirTudo({}),
    ]
    for (const escrever of escritas) {
      await expect(escrever()).rejects.toBeInstanceOf(ErroSomenteLeitura)
      await expect(escrever()).rejects.toMatchObject({ status: 503 })
    }

    expect(await base.exportarTudo()).toEqual(antes)
  })
})

describe('decoradores empilhados', () => {
  it('ComLog por fora de SomenteLeitura registra a falha', async () => {
    const logger = loggerFalso()
    const armazenamento = new ArmazenamentoComLog(
      new ArmazenamentoSomenteLeitura(new ArmazenamentoEmMemoria()),
      logger,
    )

    await expect(armazenamento.salvarDia({ data: '2026-11-28' })).rejects.toMatchObject({
      status: 503,
    })
    expect(logger.linhas.error).toHaveLength(1)
    expect(logger.linhas.error[0]).toMatch(/salvarDia falhou .*somente leitura/)
    expect(logger.linhas.info).toHaveLength(0)
  })
})
