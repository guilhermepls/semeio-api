import { EstrategiaSequencia } from './EstrategiaSequencia.js'

export class SequenciaDiaCompleto extends EstrategiaSequencia {
  diaValido(data, ativos, feitosNoDia) {
    return (
      ativos.length > 0 &&
      Boolean(feitosNoDia) &&
      ativos.every((h) => feitosNoDia.has(h.id))
    )
  }
}
