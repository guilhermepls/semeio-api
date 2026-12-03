import cors from 'cors'
import express from 'express'
import { ControladorAcompanhamento } from './controladores/ControladorAcompanhamento.js'
import { ControladorBackup } from './controladores/ControladorBackup.js'
import { ControladorDias } from './controladores/ControladorDias.js'
import { ControladorHabitos } from './controladores/ControladorHabitos.js'
import { ControladorRegistros } from './controladores/ControladorRegistros.js'
import { ValidadorDeData } from './dominio/ValidadorDeData.js'
import { BarramentoEventos } from './eventos/BarramentoEventos.js'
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
}) {
  const validadorDeData = new ValidadorDeData(relogio)

  const controladores = {
    habitos: new ControladorHabitos(
      new ServicoHabitos(armazenamento, relogio, eventos),
    ),
    registros: new ControladorRegistros(
      new ServicoRegistros(armazenamento, validadorDeData, eventos),
    ),
    dias: new ControladorDias(new ServicoDias(armazenamento, validadorDeData)),
    acompanhamento: new ControladorAcompanhamento(
      new ServicoAcompanhamento(armazenamento, relogio),
    ),
    backup: new ControladorBackup(new ServicoBackup(armazenamento)),
  }

  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: origemPermitida }))
  app.use(express.json({ limit: '5mb' })) 
  app.use('/api', criarRotas(controladores))
  app.use(rotaNaoEncontrada)
  app.use(tratadorDeErros)
  return app
}