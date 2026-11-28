export class ControladorDias {
  constructor(servico) {
    this.servico = servico
  }

  buscar = async (req, res) => {
    res.json(await this.servico.buscar(req.params.data))
  }

  salvar = async (req, res) => {
    res.json(await this.servico.salvar(req.params.data, req.body ?? {}))
  }
}