import { criarApp } from './app.js'
import { ArmazenamentoArquivoJson } from './armazenamento/ArmazenamentoArquivoJson.js'
import { config } from './config.js'
import { Relogio } from './dominio/Relogio.js'

const armazenamento = new ArmazenamentoArquivoJson(config.arquivoDados)
await armazenamento.iniciar()

const app = criarApp({
  armazenamento,
  relogio: new Relogio(config.fusoHorario),
  origemPermitida: config.origemPermitida,
})

app.listen(config.porta, () => {
  console.log(`Semeio API em http://localhost:${config.porta}/api`)
})