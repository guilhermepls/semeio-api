import { exigirData } from '../dominio/datas.js'
import { DiaRegistro } from '../dominio/DiaRegistro.js'

export class ServicoDias {
  constructor(armazenamento, validadorDeData) {
    this.armazenamento = armazenamento
    this.validadorDeData = validadorDeData
  }

  async buscar(data) {
    exigirData(data)
    const dados = await this.armazenamento.buscarDia(data)
    return dados ?? new DiaRegistro({ data }).paraDados()
  }

  async salvar(data, { momento, humor }) {
    this.validadorDeData.validar(data)
    const dia = new DiaRegistro({ data, momento, humor })

    if (dia.estaVazio()) await this.armazenamento.removerDia(data)
    else await this.armazenamento.salvarDia(dia.paraDados())

    return dia.paraDados()
  }
}