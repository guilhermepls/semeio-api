import { diasDoMes, exigirMes, somarDias } from '../dominio/datas.js'
import { Habito } from '../dominio/Habito.js'

const LIMITE_SEQUENCIA = 365

export class ServicoAcompanhamento {
  constructor(armazenamento, relogio) {
    this.armazenamento = armazenamento
    this.relogio = relogio
  }

  async sequenciaAtual() {
    const hoje = this.relogio.hoje()
    const ativos = await this.#habitosAtivos()
    if (ativos.length === 0) return { sequencia: 0 }

    const registros = await this.armazenamento.listarRegistrosEntre(
      somarDias(hoje, -LIMITE_SEQUENCIA),
      hoje,
    )
    const feitosPorDia = this.#indexarFeitos(registros)
    const diaCompleto = (data) => {
      const feitos = feitosPorDia.get(data)
      return Boolean(feitos) && ativos.every((h) => feitos.has(h.id))
    }

    let dia = hoje
    if (!diaCompleto(dia)) dia = somarDias(dia, -1)

    let total = 0
    while (total < LIMITE_SEQUENCIA && diaCompleto(dia)) {
      total += 1
      dia = somarDias(dia, -1)
    }
    return { sequencia: total }
  }

  async obterMes(mes) {
    exigirMes(mes)
    const datas = diasDoMes(mes)
    const inicio = datas[0]
    const fim = datas[datas.length - 1]

    const [habitos, registros, dias] = await Promise.all([
      this.#habitosAtivos(),
      this.armazenamento.listarRegistrosEntre(inicio, fim),
      this.armazenamento.listarDiasEntre(inicio, fim),
    ])

    const feitosPorDia = this.#indexarFeitos(registros)
    const humorPorDia = new Map(
      dias.filter((d) => d.humor !== null).map((d) => [d.data, d.humor]),
    )
    const previstos = habitos.filter((h) => h.estaPrevistoNoMes(mes))
    const objetivo = previstos.find((h) => h.ehObjetivoDoMes(mes))

    return datas.map((data) => {
      const feitos = feitosPorDia.get(data) ?? new Set()
      const cumpridos = previstos.filter((h) => feitos.has(h.id)).length
      return {
        data,
        previstos: previstos.length,
        cumpridos,
        taxa: previstos.length > 0 ? cumpridos / previstos.length : 0,
        humor: humorPorDia.get(data) ?? null,
        objetivoCumprido: objetivo ? feitos.has(objetivo.id) : null,
      }
    })
  }

  async #habitosAtivos() {
    const dados = await this.armazenamento.listarHabitos()
    return dados.map((d) => Habito.reconstruir(d)).filter((h) => !h.arquivado)
  }

  #indexarFeitos(registros) {
    const mapa = new Map()
    for (const registro of registros) {
      if (registro.feito !== true) continue
      if (!mapa.has(registro.data)) mapa.set(registro.data, new Set())
      mapa.get(registro.data).add(registro.habitoId)
    }
    return mapa
  }
}