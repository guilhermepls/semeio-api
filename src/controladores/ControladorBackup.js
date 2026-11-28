export class ControladorBackup {
  constructor(servico) {
    this.servico = servico
  }

  exportar = async (req, res) => {
    res.json(await this.servico.exportar())
  }

  importar = async (req, res) => {
    res.json(await this.servico.importar(req.body))
  }
}