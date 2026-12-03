import { ObservadorEvento } from './ObservadorEvento.js'

export class ObservadorLog extends ObservadorEvento {
  constructor(registrador = console) {
    super()
    this.registrador = registrador
  }

  atualizar(evento, dados) {
    this.registrador.log(`[evento] ${evento}`, dados)
  }
}
