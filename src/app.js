import cors from 'cors'
import express from 'express'
import { ValidadorDeData } from './dominio/ValidadorDeData.js'
import { SequenciaDiaCompleto } from './estrategias/SequenciaDiaCompleto.js'
import { BarramentoEventos } from './eventos/BarramentoEventos.js'
import { FachadaSemeio } from './fachada/FachadaSemeio.js'
import { rotaNaoEncontrada, tratadorDeErros } from './middlewares/erros.js'
import { criarRotas } from './rotas/rotas.js'
import { ServicoAcompanhamento } from './servicos/ServicoAcompanhamento.js'
import { ServicoBackup } from './servicos/ServicoBackup.js'
import { ServicoDias } from './servicos/ServicoDias.js'
import { ServicoHabitos } from './servicos/ServicoHabitos.js'
import { ServicoRegistros } from './servicos/ServicoRegistros.js'

export function criarApp({
  armazenamento,
  relogio,
  origemPermitida,
  eventos = new BarramentoEventos(),
  estrategiaSequencia = new SequenciaDiaCompleto(),
}) {
  const validadorDeData = new ValidadorDeData(relogio)

  const servicos = {
    habitos: new ServicoHabitos(armazenamento, relogio, eventos),
    registros: new ServicoRegistros(armazenamento, validadorDeData, eventos),
    dias: new ServicoDias(armazenamento, validadorDeData),
    acompanhamento: new ServicoAcompanhamento(
      armazenamento,
      relogio,
      estrategiaSequencia,
    ),
    backup: new ServicoBackup(armazenamento),
  }

  const fachada = new FachadaSemeio(servicos)

  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: origemPermitida }))
  app.use(express.json({ limit: '5mb' }))
  app.use('/api', criarRotas(fachada))
  app.use(rotaNaoEncontrada)
  app.use(tratadorDeErros)
  return app
}
