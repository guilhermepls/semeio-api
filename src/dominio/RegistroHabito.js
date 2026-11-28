import { exigirData } from './datas.js'
import { ErroDeValidacao } from './erros.js'

export class RegistroHabito {
  constructor({ data, habitoId, feito }) {
    exigirData(data)
    if (typeof habitoId !== 'string' || !habitoId) {
      throw new ErroDeValidacao('Hábito inválido.')
    }
    if (typeof feito !== 'boolean') {
      throw new ErroDeValidacao('O campo "feito" deve ser verdadeiro ou falso.')
    }
    this.data = data
    this.habitoId = habitoId
    this.feito = feito
  }

  paraDados() {
    return { data: this.data, habitoId: this.habitoId, feito: this.feito }
  }
}