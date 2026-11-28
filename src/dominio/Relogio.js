export class Relogio {
  constructor(fusoHorario) {
    this.formatador = new Intl.DateTimeFormat('en-CA', {
      timeZone: fusoHorario,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }

  hoje() {
    return this.formatador.format(new Date())
  }
}