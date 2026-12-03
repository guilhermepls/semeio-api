import { describe, expect, it, vi } from 'vitest'
import { BarramentoEventos } from '../src/eventos/BarramentoEventos.js'
import { ObservadorEvento } from '../src/eventos/ObservadorEvento.js'
import { ObservadorLog } from '../src/eventos/ObservadorLog.js'

describe('ObservadorEvento', () => {
  it('exige implementação de atualizar() na subclasse', () => {
    const observador = new ObservadorEvento()
    expect(() => observador.atualizar('habito.criado', {})).toThrow(
      'atualizar() não foi implementado.',
    )
  })
})

describe('BarramentoEventos', () => {
  it('notifica observadores inscritos no evento correspondente', () => {
    const barramento = new BarramentoEventos()
    const recebido = []
    const observador = { atualizar: (evento, dados) => recebido.push({ evento, dados }) }

    barramento.inscrever('habito.criado', observador)
    barramento.notificar('habito.criado', { id: 'h1', nome: 'Ler' })
    barramento.notificar('habito.excluido', { id: 'h1' })

    expect(recebido).toEqual([
      { evento: 'habito.criado', dados: { id: 'h1', nome: 'Ler' } },
    ])
  })

  it('evita duplicar notificações para o mesmo observador no mesmo evento', () => {
    const barramento = new BarramentoEventos()
    const atualizar = vi.fn()
    const observador = { atualizar }

    barramento.inscrever('habito.criado', observador)
    barramento.inscrever('habito.criado', observador)
    barramento.notificar('habito.criado', { id: 'h1' })

    expect(atualizar).toHaveBeenCalledTimes(1)
  })

  it('deixa de notificar após desinscrever', () => {
    const barramento = new BarramentoEventos()
    const atualizar = vi.fn()
    const observador = { atualizar }

    barramento.inscrever('registro.marcado', observador)
    barramento.desinscrever('registro.marcado', observador)
    barramento.notificar('registro.marcado', { data: '2026-11-28', habitoId: 'h1', feito: true })

    expect(atualizar).not.toHaveBeenCalled()
  })

  it('ignora desinscrever e notificar quando não há inscritos', () => {
    const barramento = new BarramentoEventos()
    expect(() => barramento.desinscrever('inexistente', { atualizar() {} })).not.toThrow()
    expect(() => barramento.notificar('inexistente', { id: 'h1' })).not.toThrow()
  })

  it('isola falhas de um observador sem impedir a notificação dos demais', () => {
    const barramento = new BarramentoEventos()
    const erroEspiao = vi.spyOn(console, 'error').mockImplementation(() => {})
    const falho = {
      atualizar() {
        throw new Error('Falha simulada')
      },
    }
    const saudavel = { atualizar: vi.fn() }

    barramento.inscrever('habito.criado', falho)
    barramento.inscrever('habito.criado', saudavel)

    expect(() => barramento.notificar('habito.criado', { id: 'h1' })).not.toThrow()
    expect(saudavel.atualizar).toHaveBeenCalledWith('habito.criado', { id: 'h1' })
    expect(erroEspiao).toHaveBeenCalledTimes(1)
    erroEspiao.mockRestore()
  })

  it('isola mutações nos dados entre observadores', () => {
    const barramento = new BarramentoEventos()
    const primeiro = {
      atualizar(_, dados) {
        dados.nome = 'Alterado'
      },
    }
    const segundo = { atualizar: vi.fn() }

    barramento.inscrever('habito.criado', primeiro)
    barramento.inscrever('habito.criado', segundo)
    barramento.notificar('habito.criado', { id: 'h1', nome: 'Ler' })

    expect(segundo.atualizar).toHaveBeenCalledWith('habito.criado', {
      id: 'h1',
      nome: 'Ler',
    })
  })
})

describe('ObservadorLog', () => {
  it('registra o evento e os dados no registrador informado', () => {
    const registrador = { log: vi.fn() }
    const observador = new ObservadorLog(registrador)

    expect(observador).toBeInstanceOf(ObservadorEvento)
    observador.atualizar('habito.criado', { id: 'h1', nome: 'Ler' })

    expect(registrador.log).toHaveBeenCalledWith('[evento] habito.criado', {
      id: 'h1',
      nome: 'Ler',
    })
  })
})
