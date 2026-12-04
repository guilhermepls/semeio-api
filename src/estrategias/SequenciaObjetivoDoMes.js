import { mesDe } from '../dominio/datas.js'
import { EstrategiaSequencia } from './EstrategiaSequencia.js'

export class SequenciaObjetivoDoMes extends EstrategiaSequencia {
  diaValido(data, ativos, feitosNoDia) {
    if (!feitosNoDia) return false
    const objetivo = ativos.find((h) => h.ehObjetivoDoMes(mesDe(data)))
    return Boolean(objetivo) && feitosNoDia.has(objetivo.id)
  }
}
