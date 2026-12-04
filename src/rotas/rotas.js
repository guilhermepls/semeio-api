import { Router } from 'express'

export function criarRotas(fachada) {
  const rotas = Router()

  rotas.get('/saude', fachada.saude)

  rotas.get('/habitos', fachada.listarHabitos)
  rotas.post('/habitos', fachada.criarHabito)
  rotas.put('/habitos/:id', fachada.editarHabito)
  rotas.post('/habitos/:id/arquivar', fachada.arquivarHabito)
  rotas.post('/habitos/:id/objetivo', fachada.definirObjetivo)
  rotas.delete('/habitos/:id', fachada.excluirHabito)

  rotas.get('/registros', fachada.listarRegistros)
  rotas.put('/registros/:data/:habitoId', fachada.marcarRegistro)

  rotas.get('/dias/:data', fachada.buscarDia)
  rotas.put('/dias/:data', fachada.salvarDia)

  rotas.get('/progresso/sequencia', fachada.consultarSequencia)
  rotas.get('/acompanhamento', fachada.acompanharMes)

  rotas.get('/backup', fachada.exportarBackup)
  rotas.put('/backup', fachada.importarBackup)

  return rotas
}
