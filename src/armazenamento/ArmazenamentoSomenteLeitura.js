import { ErroDeAplicacao } from '../dominio/erros.js'
import { ArmazenamentoDecorator } from './ArmazenamentoDecorator.js'

export class ErroSomenteLeitura extends ErroDeAplicacao {
  constructor() {
    super('A API está em modo somente leitura. Tente novamente mais tarde.', 503)
  }
}

export class ArmazenamentoSomenteLeitura extends ArmazenamentoDecorator {
  async salvarHabitos() { this.bloquear() }
  async removerHabito() { this.bloquear() }
  async salvarRegistro() { this.bloquear() }
  async salvarDia() { this.bloquear() }
  async removerDia() { this.bloquear() }
  async substituirTudo() { this.bloquear() }

  bloquear() {
    throw new ErroSomenteLeitura()
  }
}
