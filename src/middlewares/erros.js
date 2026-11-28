import { ErroDeAplicacao } from '../dominio/erros.js'

export function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: { mensagem: 'Rota não encontrada.' } })
}

// O Express identifica tratador de erros pelos 4 parâmetros.
export function tratadorDeErros(erro, req, res, next) {
  if (erro instanceof ErroDeAplicacao) {
    return res.status(erro.status).json({ erro: { mensagem: erro.message } })
  }
  if (erro.type === 'entity.parse.failed') {
    return res
      .status(400)
      .json({ erro: { mensagem: 'O corpo da requisição não é um JSON válido.' } })
  }
  if (erro.type === 'entity.too.large') {
    return res
      .status(413)
      .json({ erro: { mensagem: 'O corpo da requisição é grande demais.' } })
  }
  console.error(erro)
  res.status(500).json({ erro: { mensagem: 'Erro interno. Tente novamente.' } })
}