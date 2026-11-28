import { DiaRegistro } from '../dominio/DiaRegistro.js'
import { ErroDeValidacao } from '../dominio/erros.js'
import { Habito } from '../dominio/Habito.js'
import { RegistroHabito } from '../dominio/RegistroHabito.js'

const VERSAO = 1
const comoLista = (valor) => (Array.isArray(valor) ? valor : [])

export class ServicoBackup {
  constructor(armazenamento) {
    this.armazenamento = armazenamento
  }

  async exportar() {
    const dados = await this.armazenamento.exportarTudo()
    return { versao: VERSAO, exportadoEm: new Date().toISOString(), ...dados }
  }

  async importar(corpo) {
    if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
      throw new ErroDeValidacao('A estrutura dos dados deve ser um objeto JSON.')
    }
    if (corpo.versao !== undefined && corpo.versao !== VERSAO) {
      throw new ErroDeValidacao(`Versão de backup não suportada: ${corpo.versao}.`)
    }

    const habitos = new Map()
    for (const item of comoLista(corpo.habitos)) {
      const habito = Habito.reconstruir(item)
      habitos.set(habito.id, habito.paraDados())
    }

    const registros = new Map()
    for (const item of comoLista(corpo.registros)) {
      const registro = new RegistroHabito(item ?? {})
      if (!habitos.has(registro.habitoId)) continue // descarta registros órfãos
      registros.set(`${registro.data}|${registro.habitoId}`, registro.paraDados())
    }

    const dias = new Map()
    for (const item of comoLista(corpo.dias)) {
      const dia = new DiaRegistro(item ?? {})
      if (!dia.estaVazio()) dias.set(dia.data, dia.paraDados())
    }

    await this.armazenamento.substituirTudo({
      habitos: [...habitos.values()],
      registros: [...registros.values()],
      dias: [...dias.values()],
    })

    return {
      habitos: habitos.size,
      registros: registros.size,
      dias: dias.size,
    }
  }
}