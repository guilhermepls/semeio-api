export class ControladorHabitos {
  constructor(servico) {
    this.servico = servico
  }

  listar = async (req, res) => {
    res.json(await this.servico.listarAtivos())
  }

  criar = async (req, res) => {
    const habito = await this.servico.criar(req.body ?? {})
    res.status(201).json(habito)
  }

  editar = async (req, res) => {
    res.json(await this.servico.editar(req.params.id, req.body ?? {}))
  }

  arquivar = async (req, res) => {
    await this.servico.arquivar(req.params.id)
    res.status(204).end()
  }

  definirObjetivo = async (req, res) => {
    res.json(await this.servico.definirObjetivo(req.params.id))
  }

  excluir = async (req, res) => {
    await this.servico.excluir(req.params.id)
    res.status(204).end()
  }
}