import { randomUUID } from 'node:crypto'
import { mesDe } from '../dominio/datas.js'
import { ErroDeConflito, ErroNaoEncontrado } from '../dominio/erros.js'
import { Habito } from '../dominio/Habito.js'

export class ServicoHabitos {
  constructor(armazenamento, relogio, eventos = null) {
    this.armazenamento = armazenamento
    this.relogio = relogio
    this.eventos = eventos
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
    const dados = novo.paraDados()
    await this.armazenamento.salvarHabitos([dados])
    this.eventos?.notificar('habito.criado', dados)
    return dados
  }

  async editar(id, { nome, tipo }) {
    const todos = await this.#carregarTodos()
    const atual = this.#encontrar(todos, id)
    Habito.validarTipo(tipo)

    const editado =
      tipo === 'objetivo' ? atual.comoObjetivo(this.#mesAtual()) : atual.comoComum()
    editado.renomear(nome)

    this.#garantirUnicidade(todos, editado)
    const dados = editado.paraDados()
    await this.armazenamento.salvarHabitos([dados])
    this.eventos?.notificar('habito.editado', dados)
    return dados
  }

  async arquivar(id) {
    const todos = await this.#carregarTodos()
    const habito = this.#encontrar(todos, id)
    habito.arquivar()
    await this.armazenamento.salvarHabitos([habito.paraDados()])
    this.eventos?.notificar('habito.arquivado', { id })
  }

  async excluir(id) {
    const existente = await this.armazenamento.buscarHabito(id)
    if (!existente) throw new ErroNaoEncontrado('Hábito não encontrado.')
    await this.armazenamento.removerHabito(id)
    this.eventos?.notificar('habito.excluido', { id })
  }

  async definirObjetivo(id) {
    const todos = await this.#carregarTodos()
    const alvo = this.#encontrar(todos, id)
    const mes = this.#mesAtual()

    const rebaixados = todos
      .filter((h) => !h.arquivado && h.id !== id && h.ehObjetivoDoMes(mes))
      .map((h) => h.comoComum())
    const promovido = alvo.comoObjetivo(mes)
    const dados = promovido.paraDados()

    await this.armazenamento.salvarHabitos(
      [...rebaixados.map((h) => h.paraDados()), dados],
    )
    this.eventos?.notificar('habito.objetivoDefinido', dados)
    return dados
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