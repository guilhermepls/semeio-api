import { ArmazenamentoDados } from './ArmazenamentoDados.js'

const comoLista = (valor) => (Array.isArray(valor) ? valor : [])

function normalizar(dados = {}) {
  return {
    habitos: comoLista(dados.habitos),
    registros: comoLista(dados.registros),
    dias: comoLista(dados.dias),
  }
}

export class ArmazenamentoEmMemoria extends ArmazenamentoDados {
  constructor(dadosIniciais = {}) {
    super()
    this.estado = normalizar(structuredClone(dadosIniciais))
  }

  async aoAlterar() {}

  carregar(dados) {
    this.estado = normalizar(structuredClone(dados))
  }

  async listarHabitos() {
    return structuredClone(this.estado.habitos)
  }

  async buscarHabito(id) {
    const habito = this.estado.habitos.find((h) => h.id === id)
    return habito ? structuredClone(habito) : null
  }

  async salvarHabitos(lista) {
    for (const dados of lista) {
      const indice = this.estado.habitos.findIndex((h) => h.id === dados.id)
      if (indice >= 0) this.estado.habitos[indice] = structuredClone(dados)
      else this.estado.habitos.push(structuredClone(dados))
    }
    await this.aoAlterar()
  }

  async removerHabito(id) {
    this.estado.habitos = this.estado.habitos.filter((h) => h.id !== id)
    this.estado.registros = this.estado.registros.filter(
      (r) => r.habitoId !== id,
    )
    await this.aoAlterar()
  }

  async listarRegistrosEntre(inicio, fim) {
    return structuredClone(
      this.estado.registros.filter((r) => r.data >= inicio && r.data <= fim),
    )
  }

  async salvarRegistro(dados) {
    const indice = this.estado.registros.findIndex(
      (r) => r.data === dados.data && r.habitoId === dados.habitoId,
    )
    if (indice >= 0) this.estado.registros[indice] = structuredClone(dados)
    else this.estado.registros.push(structuredClone(dados))
    await this.aoAlterar()
  }

  async buscarDia(data) {
    const dia = this.estado.dias.find((d) => d.data === data)
    return dia ? structuredClone(dia) : null
  }

  async listarDiasEntre(inicio, fim) {
    return structuredClone(
      this.estado.dias.filter((d) => d.data >= inicio && d.data <= fim),
    )
  }

  async salvarDia(dados) {
    const indice = this.estado.dias.findIndex((d) => d.data === dados.data)
    if (indice >= 0) this.estado.dias[indice] = structuredClone(dados)
    else this.estado.dias.push(structuredClone(dados))
    await this.aoAlterar()
  }

  async removerDia(data) {
    this.estado.dias = this.estado.dias.filter((d) => d.data !== data)
    await this.aoAlterar()
  }

  async exportarTudo() {
    return structuredClone(this.estado)
  }

  async substituirTudo(dados) {
    this.carregar(dados)
    await this.aoAlterar()
  }
}