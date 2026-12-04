export class BarramentoEventos {
  #ouvintes = new Map()

  inscrever(evento, observador) {
    if (!this.#ouvintes.has(evento)) {
      this.#ouvintes.set(evento, new Set())
    }
    this.#ouvintes.get(evento).add(observador)
  }

  desinscrever(evento, observador) {
    const grupo = this.#ouvintes.get(evento)
    if (!grupo) return
    grupo.delete(observador)
    if (grupo.size === 0) this.#ouvintes.delete(evento)
  }

  notificar(evento, dados) {
    const grupo = this.#ouvintes.get(evento)
    if (!grupo) return
    for (const observador of grupo) {
      try {
        const copia = dados === undefined ? undefined : structuredClone(dados)
        observador.atualizar(evento, copia)
      } catch (erro) {
        console.error(`Erro no observador do evento "${evento}":`, erro)
      }
    }
  }
}
