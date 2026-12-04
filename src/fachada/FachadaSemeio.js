import { ControladorAcompanhamento } from '../controladores/ControladorAcompanhamento.js'
import { ControladorBackup } from '../controladores/ControladorBackup.js'
import { ControladorDias } from '../controladores/ControladorDias.js'
import { ControladorHabitos } from '../controladores/ControladorHabitos.js'
import { ControladorRegistros } from '../controladores/ControladorRegistros.js'

export class FachadaSemeio {
  #habitos
  #registros
  #dias
  #acompanhamento
  #backup

  constructor({ habitos, registros, dias, acompanhamento, backup }) {
    this.#habitos = new ControladorHabitos(habitos)
    this.#registros = new ControladorRegistros(registros)
    this.#dias = new ControladorDias(dias)
    this.#acompanhamento = new ControladorAcompanhamento(acompanhamento)
    this.#backup = new ControladorBackup(backup)
  }

  saude = (req, res) => res.json({ status: 'ok' })

  listarHabitos = (req, res) => this.#habitos.listar(req, res)
  criarHabito = (req, res) => this.#habitos.criar(req, res)
  editarHabito = (req, res) => this.#habitos.editar(req, res)
  arquivarHabito = (req, res) => this.#habitos.arquivar(req, res)
  definirObjetivo = (req, res) => this.#habitos.definirObjetivo(req, res)
  excluirHabito = (req, res) => this.#habitos.excluir(req, res)

  listarRegistros = (req, res) => this.#registros.listar(req, res)
  marcarRegistro = (req, res) => this.#registros.marcar(req, res)

  buscarDia = (req, res) => this.#dias.buscar(req, res)
  salvarDia = (req, res) => this.#dias.salvar(req, res)

  consultarSequencia = (req, res) => this.#acompanhamento.sequencia(req, res)
  acompanharMes = (req, res) => this.#acompanhamento.mes(req, res)

  exportarBackup = (req, res) => this.#backup.exportar(req, res)
  importarBackup = (req, res) => this.#backup.importar(req, res)
}
