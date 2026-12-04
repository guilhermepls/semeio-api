import { ArmazenamentoDados } from './ArmazenamentoDados.js'

export class ArmazenamentoDecorator extends ArmazenamentoDados {
  constructor(componente) {
    super()
    if (!(componente instanceof ArmazenamentoDados)) {
      throw new TypeError('O componente precisa ser um ArmazenamentoDados.')
    }
    this.componente = componente
  }

  listarHabitos(...args) { return this.componente.listarHabitos(...args) }
  buscarHabito(...args) { return this.componente.buscarHabito(...args) }
  salvarHabitos(...args) { return this.componente.salvarHabitos(...args) }
  removerHabito(...args) { return this.componente.removerHabito(...args) }

  listarRegistrosEntre(...args) { return this.componente.listarRegistrosEntre(...args) }
  salvarRegistro(...args) { return this.componente.salvarRegistro(...args) }

  buscarDia(...args) { return this.componente.buscarDia(...args) }
  listarDiasEntre(...args) { return this.componente.listarDiasEntre(...args) }
  salvarDia(...args) { return this.componente.salvarDia(...args) }
  removerDia(...args) { return this.componente.removerDia(...args) }

  exportarTudo(...args) { return this.componente.exportarTudo(...args) }
  substituirTudo(...args) { return this.componente.substituirTudo(...args) }
}
