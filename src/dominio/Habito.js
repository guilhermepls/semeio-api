import { ehMesValido } from './datas.js'
import { ErroDeValidacao } from './erros.js'

export const LIMITE_NOME = 60
const TIPOS = ['objetivo', 'comum']

export class Habito {
  constructor({ id, nome, mes, arquivado = false }) {
    if (new.target === Habito) {
      throw new Error('Habito é abstrata: use HabitoObjetivo ou HabitoComum.')
    }
    if (typeof id !== 'string' || !id) {
      throw new ErroDeValidacao('Hábito sem identificador.')
    }
    if (!ehMesValido(mes)) throw new ErroDeValidacao('Mês do hábito inválido.')

    this.id = id
    this.nome = Habito.normalizarNome(nome)
    this.mes = mes
    this.arquivado = arquivado === true
  }

  static normalizarNome(nome) {
    const texto = typeof nome === 'string' ? nome.trim() : ''
    if (!texto) throw new ErroDeValidacao('Informe o nome do hábito.')
    if (texto.length > LIMITE_NOME) {
      throw new ErroDeValidacao(
        `O nome deve ter até ${LIMITE_NOME} caracteres.`,
      )
    }
    return texto
  }

  static validarTipo(tipo) {
    if (!TIPOS.includes(tipo)) throw new ErroDeValidacao('Tipo de hábito inválido.')
  }

  static reconstruir(dados) {
    Habito.validarTipo(dados?.tipo)
    return dados.tipo === 'objetivo'
      ? new HabitoObjetivo(dados)
      : new HabitoComum(dados)
  }

  get tipo() {
    throw new Error('Implemente "tipo" na subclasse.')
  }

  estaPrevistoNoMes() {
    throw new Error('Implemente "estaPrevistoNoMes" na subclasse.')
  }

  ehObjetivoDoMes() {
    throw new Error('Implemente "ehObjetivoDoMes" na subclasse.')
  }

  comoComum() {
    throw new Error('Implemente "comoComum" na subclasse.')
  }

  comoObjetivo(mes) {
    return new HabitoObjetivo({ ...this, mes })
  }

  renomear(nome) {
    this.nome = Habito.normalizarNome(nome)
  }

  arquivar() {
    this.arquivado = true
  }

  paraDados() {
    return {
      id: this.id,
      nome: this.nome,
      tipo: this.tipo,
      mes: this.mes,
      arquivado: this.arquivado,
    }
  }
}

export class HabitoObjetivo extends Habito {
  get tipo() {
    return 'objetivo'
  }

  estaPrevistoNoMes(mes) {
    return this.mes === mes
  }

  ehObjetivoDoMes(mes) {
    return this.mes === mes
  }

  comoComum() {
    return new HabitoComum({ ...this })
  }
}

export class HabitoComum extends Habito {
  get tipo() {
    return 'comum'
  }

  estaPrevistoNoMes() {
    return true
  }

  ehObjetivoDoMes() {
    return false
  }

  comoComum() {
    return this
  }
}