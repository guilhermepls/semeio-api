import { ehDataValida, somarDias } from './datas.js'
import { ErroDeValidacao } from './erros.js'

export const LIMITE_DIAS = 365

export class ValidadorDeData {
  constructor(relogio) {
    this.relogio = relogio
  }

  primeiroDiaPermitido() {
    return somarDias(this.relogio.hoje(), -LIMITE_DIAS)
  }

  validar(data) {
    if (!ehDataValida(data)) throw new ErroDeValidacao('Data inválida.')
    if (data > this.relogio.hoje()) {
      throw new ErroDeValidacao('Não é possível marcar um dia futuro.')
    }
    if (data < this.primeiroDiaPermitido()) {
      throw new ErroDeValidacao(
        `Só é possível consultar e editar os últimos ${LIMITE_DIAS} dias.`,
      )
    }
  }
}