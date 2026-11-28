export class ControladorRegistros {
  constructor(servico) {
    this.servico = servico
  }

  listar = async (req, res) => {
    res.json(await this.servico.listarDoDia(req.query.data))
  }

  marcar = async (req, res) => {
    const { data, habitoId } = req.params
    const { feito } = req.body ?? {}
    res.json(await this.servico.marcar(data, habitoId, feito))
  }
}