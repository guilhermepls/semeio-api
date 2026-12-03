import { exigirData } from '../dominio/datas.js'
import { ErroNaoEncontrado } from '../dominio/erros.js'
import { RegistroHabito } from '../dominio/RegistroHabito.js'

export class ServicoRegistros {
  constructor(armazenamento, validadorDeData, eventos = null) {
    this.armazenamento = armazenamento
    this.validadorDeData = validadorDeData
    this.eventos = eventos
  }

  async listarDoDia(data) {
    exigirData(data)
    return this.armazenamento.listarRegistrosEntre(data, data)
  }

  async marcar(data, habitoId, feito) {
    this.validadorDeData.validar(data)

    const habito = await this.armazenamento.buscarHabito(habitoId)
    if (!habito || habito.arquivado) {
      throw new ErroNaoEncontrado('Hábito não encontrado.')
    }

    const registro = new RegistroHabito({ data, habitoId, feito })
    const dados = registro.paraDados()
    await this.armazenamento.salvarRegistro(dados)
    this.eventos?.notificar('registro.marcado', dados)
    return dados
  }
}