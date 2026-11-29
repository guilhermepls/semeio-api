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
      this.carregar(JSON.parse(conteudo))
    } catch (erro) {
      if (erro.code === 'ENOENT') return
      throw new Error(`Não foi possível ler ${this.caminho}: ${erro.message}`)
    }
  }

  async aoAlterar() {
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
}