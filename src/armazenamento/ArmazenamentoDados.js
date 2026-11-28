function naoImplementado(nome) {
  throw new Error(`${nome}() não foi implementado.`)
}

export class ArmazenamentoDados {
  async listarHabitos() { naoImplementado('listarHabitos') }
  async buscarHabito() { naoImplementado('buscarHabito') }
  async salvarHabitos() { naoImplementado('salvarHabitos') }
  async removerHabito() { naoImplementado('removerHabito') }

  async listarRegistrosEntre() { naoImplementado('listarRegistrosEntre') }
  async salvarRegistro() { naoImplementado('salvarRegistro') }

  async buscarDia() { naoImplementado('buscarDia') }
  async listarDiasEntre() { naoImplementado('listarDiasEntre') }
  async salvarDia() { naoImplementado('salvarDia') }
  async removerDia() { naoImplementado('removerDia') }

  async exportarTudo() { naoImplementado('exportarTudo') }
  async substituirTudo() { naoImplementado('substituirTudo') }
}