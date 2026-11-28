import { exigirData } from './datas.js'
import { ErroDeValidacao } from './erros.js'

export const LIMITE_MOMENTO = 500

export class DiaRegistro {
  constructor({ data, momento = '', humor = null }) {
    exigirData(data)
    if (typeof momento !== 'string') {
      throw new ErroDeValidacao('O momento deve ser um texto.')
    }
    const texto = momento.trim()
    if (texto.length > LIMITE_MOMENTO) {
      throw new ErroDeValidacao(
        `O momento deve ter até ${LIMITE_MOMENTO} caracteres.`,
      )
    }
    if (humor !== null && !(Number.isInteger(humor) && humor >= 1 && humor <= 5)) {
      throw new ErroDeValidacao('O humor deve ser um número de 1 a 5.')
    }
    this.data = data
    this.momento = texto
    this.humor = humor
  }

  estaVazio() {
    return !this.momento && this.humor === null
  }

  paraDados() {
    return { data: this.data, momento: this.momento, humor: this.humor }
  }
}