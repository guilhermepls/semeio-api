import { criarApp } from './app.js'
import { ArmazenamentoArquivoJson } from './armazenamento/ArmazenamentoArquivoJson.js'
import { config } from './config.js'
import { Relogio } from './dominio/Relogio.js'
import { BarramentoEventos } from './eventos/BarramentoEventos.js'
import { ObservadorLog } from './eventos/ObservadorLog.js'

const EVENTOS = [
  'habito.criado',
  'habito.editado',
  'habito.arquivado',
  'habito.excluido',
  'habito.objetivoDefinido',
  'registro.marcado',
]

const armazenamento = new ArmazenamentoArquivoJson(config.arquivoDados)
await armazenamento.iniciar()

const eventos = new BarramentoEventos()
const observadorLog = new ObservadorLog()
for (const evento of EVENTOS) {
  eventos.inscrever(evento, observadorLog)
}

const app = criarApp({
  armazenamento,
  relogio: new Relogio(config.fusoHorario),
  origemPermitida: config.origemPermitida,
  eventos,
})

app.listen(config.porta, () => {
  console.log(`Semeio API em http://localhost:${config.porta}/api`)
})