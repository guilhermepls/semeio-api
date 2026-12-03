import { ArmazenamentoDecorator } from './ArmazenamentoDecorator.js'

export class ArmazenamentoComLog extends ArmazenamentoDecorator {
  constructor(componente, logger = console) {
    super(componente)
    this.logger = logger
  }

  listarHabitos(...args) { return this.registrar('listarHabitos', () => super.listarHabitos(...args)) }
  buscarHabito(...args) { return this.registrar('buscarHabito', () => super.buscarHabito(...args)) }
  salvarHabitos(...args) { return this.registrar('salvarHabitos', () => super.salvarHabitos(...args)) }
  removerHabito(...args) { return this.registrar('removerHabito', () => super.removerHabito(...args)) }

  listarRegistrosEntre(...args) { return this.registrar('listarRegistrosEntre', () => super.listarRegistrosEntre(...args)) }
  salvarRegistro(...args) { return this.registrar('salvarRegistro', () => super.salvarRegistro(...args)) }

  buscarDia(...args) { return this.registrar('buscarDia', () => super.buscarDia(...args)) }
  listarDiasEntre(...args) { return this.registrar('listarDiasEntre', () => super.listarDiasEntre(...args)) }
  salvarDia(...args) { return this.registrar('salvarDia', () => super.salvarDia(...args)) }
  removerDia(...args) { return this.registrar('removerDia', () => super.removerDia(...args)) }

  exportarTudo(...args) { return this.registrar('exportarTudo', () => super.exportarTudo(...args)) }
  substituirTudo(...args) { return this.registrar('substituirTudo', () => super.substituirTudo(...args)) }

  async registrar(operacao, executar) {
    const inicio = performance.now()
    const duracao = () => (performance.now() - inicio).toFixed(1)
    try {
      const resultado = await executar()
      this.logger.info(`[armazenamento] ${operacao} ok (${duracao()} ms)`)
      return resultado
    } catch (erro) {
      this.logger.error(`[armazenamento] ${operacao} falhou (${duracao()} ms): ${erro.message}`)
      throw erro
    }
  }
}
