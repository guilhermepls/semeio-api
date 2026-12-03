import { criarApp } from './app.js'
import { ArmazenamentoArquivoJson } from './armazenamento/ArmazenamentoArquivoJson.js'
import { ArmazenamentoComLog } from './armazenamento/ArmazenamentoComLog.js'
import { ArmazenamentoSomenteLeitura } from './armazenamento/ArmazenamentoSomenteLeitura.js'
import { config } from './config.js'
import { Relogio } from './dominio/Relogio.js'

const arquivoJson = new ArmazenamentoArquivoJson(config.arquivoDados)
await arquivoJson.iniciar()

let armazenamento = arquivoJson
if (config.somenteLeitura) armazenamento = new ArmazenamentoSomenteLeitura(armazenamento)
if (config.logArmazenamento) armazenamento = new ArmazenamentoComLog(armazenamento)

const app = criarApp({
  armazenamento,
  relogio: new Relogio(config.fusoHorario),
  origemPermitida: config.origemPermitida,
})

app.listen(config.porta, () => {
  console.log(`Semeio API em http://localhost:${config.porta}/api`)
})
