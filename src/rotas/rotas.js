import { Router } from 'express'

export function criarRotas({ habitos, registros, dias, acompanhamento, backup }) {
  const rotas = Router()

  rotas.get('/saude', (req, res) => res.json({ status: 'ok' }))

  rotas.get('/habitos', habitos.listar)
  rotas.post('/habitos', habitos.criar)
  rotas.put('/habitos/:id', habitos.editar)
  rotas.post('/habitos/:id/arquivar', habitos.arquivar)
  rotas.post('/habitos/:id/objetivo', habitos.definirObjetivo)
  rotas.delete('/habitos/:id', habitos.excluir)

  rotas.get('/registros', registros.listar)
  rotas.put('/registros/:data/:habitoId', registros.marcar)

  rotas.get('/dias/:data', dias.buscar)
  rotas.put('/dias/:data', dias.salvar)

  rotas.get('/progresso/sequencia', acompanhamento.sequencia)
  rotas.get('/acompanhamento', acompanhamento.mes)

  rotas.get('/backup', backup.exportar)
  rotas.put('/backup', backup.importar)

  return rotas
}