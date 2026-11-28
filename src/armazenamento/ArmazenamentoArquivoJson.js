import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { ArmazenamentoEmMemoria } from './ArmazenamentoEmMemoria.js'

export class ArmazenamentoArquivoJson extends ArmazenamentoEmMemoria {
  #fila = Promise.resolve()

  constructor(caminho) {
    super()
    this.caminho = caminho
  }

  async iniciar() {
    try {
      const conteudo = await readFile(this.caminho, 'utf8')
      await super.substituirTudo(JSON.parse(conteudo))
    } catch (erro) {
      if (erro.code === 'ENOENT') return
      throw new Error(`Não foi possível ler ${this.caminho}: ${erro.message}`)
    }
  }

  // Grava em arquivo temporário e renomeia: nunca deixa o JSON pela metade.
  // A fila garante uma escrita por vez.
  #persistir() {
    const conteudo = JSON.stringify(this.estado, null, 2)
    this.#fila = this.#fila
      .catch(() => {})
      .then(async () => {
        await mkdir(dirname(this.caminho), { recursive: true })
        const temporario = `${this.caminho}.tmp`
        await writeFile(temporario, conteudo, 'utf8')
        await rename(temporario, this.caminho)
      })
    return this.#fila
  }

  async salvarHabitos(lista) {
    await super.salvarHabitos(lista)
    await this.#persistir()
  }

  async removerHabito(id) {
    await super.removerHabito(id)
    await this.#persistir()
  }

  async salvarRegistro(dados) {
    await super.salvarRegistro(dados)
    await this.#persistir()
  }

  async salvarDia(dados) {
    await super.salvarDia(dados)
    await this.#persistir()
  }

  async removerDia(data) {
    await super.removerDia(data)
    await this.#persistir()
  }

  async substituirTudo(dados) {
    await super.substituirTudo(dados)
    await this.#persistir()
  }
}