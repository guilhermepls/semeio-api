export class ErroDeAplicacao extends Error {
  constructor(mensagem, status) {
    super(mensagem)
    this.name = this.constructor.name
    this.status = status
  }
}

export class ErroDeValidacao extends ErroDeAplicacao {
  constructor(mensagem) {
    super(mensagem, 422)
  }
}

export class ErroNaoEncontrado extends ErroDeAplicacao {
  constructor(mensagem) {
    super(mensagem, 404)
  }
}

export class ErroDeConflito extends ErroDeAplicacao {
  constructor(mensagem) {
    super(mensagem, 409)
  }
}