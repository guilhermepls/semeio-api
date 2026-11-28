export class ControladorAcompanhamento {
  constructor(servico) {
    this.servico = servico
  }

  sequencia = async (req, res) => {
    res.json(await this.servico.sequenciaAtual())
  }

  mes = async (req, res) => {
    res.json(await this.servico.obterMes(req.query.mes))
  }
}