import { randomUUID } from 'node:crypto'
import { mesDe } from '../dominio/datas.js'
import { ErroDeConflito, ErroNaoEncontrado } from '../dominio/erros.js'
import { Habito } from '../dominio/Habito.js'

export class ServicoHabitos {
  constructor(armazenamento, relogio) {
    this.armazenamento = armazenamento
    this.relogio = relogio
  }

  async listarAtivos() {
    const todos = await this.#carregarTodos()
    return todos.filter((h) => !h.arquivado).map((h) => h.paraDados())
  }

  async criar({ nome, tipo }) {
    const todos = await this.#carregarTodos()
    const novo = Habito.reconstruir({
      id: randomUUID(),
      nome,
      tipo,
      mes: this.#mesAtual(),
    })
    this.#garantirUnicidade(todos, novo)
    await this.armazenamento.salvarHabitos([novo.paraDados()])
    return novo.paraDados()
  }

  async editar(id, { nome, tipo }) {
    const todos = await this.#carregarTodos()
    const atual = this.#encontrar(todos, id)
    Habito.validarTipo(tipo)

    const editado =
      tipo === 'objetivo' ? atual.comoObjetivo(this.#mesAtual()) : atual.comoComum()
    editado.renomear(nome)

    this.#garantirUnicidade(todos, editado)
    await this.armazenamento.salvarHabitos([editado.paraDados()])
    return editado.paraDados()
  }

  async arquivar(id) {
    const todos = await this.#carregarTodos()
    const habito = this.#encontrar(todos, id)
    habito.arquivar()
    await this.armazenamento.salvarHabitos([habito.paraDados()])
  }

  async excluir(id) {
    const existente = await this.armazenamento.buscarHabito(id)
    if (!existente) throw new ErroNaoEncontrado('Hábito não encontrado.')
    await this.armazenamento.removerHabito(id)
  }

  async definirObjetivo(id) {
    const todos = await this.#carregarTodos()
    const alvo = this.#encontrar(todos, id)
    const mes = this.#mesAtual()

    const rebaixados = todos
      .filter((h) => !h.arquivado && h.id !== id && h.ehObjetivoDoMes(mes))
      .map((h) => h.comoComum())
    const promovido = alvo.comoObjetivo(mes)

    await this.armazenamento.salvarHabitos(
      [...rebaixados, promovido].map((h) => h.paraDados()),
    )
    return promovido.paraDados()
  }

  #mesAtual() {
    return mesDe(this.relogio.hoje())
  }

  async #carregarTodos() {
    const dados = await this.armazenamento.listarHabitos()
    return dados.map((d) => Habito.reconstruir(d))
  }

  #encontrar(todos, id) {
    const habito = todos.find((h) => h.id === id && !h.arquivado)
    if (!habito) throw new ErroNaoEncontrado('Hábito não encontrado.')
    return habito
  }

  #garantirUnicidade(todos, habito) {
    const outros = todos.filter((h) => !h.arquivado && h.id !== habito.id)

    if (outros.some((h) => h.nome.toLowerCase() === habito.nome.toLowerCase())) {
      throw new ErroDeConflito('Já existe um hábito com esse nome.')
    }
    if (habito.ehObjetivoDoMes(habito.mes)) {
      const objetivoAtual = outros.find((h) => h.ehObjetivoDoMes(habito.mes))
      if (objetivoAtual) {
        throw new ErroDeConflito(
          `Este mês já tem um objetivo: "${objetivoAtual.nome}".`,
        )
      }
    }
  }
}