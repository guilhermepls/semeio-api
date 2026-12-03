const ativado = (valor) => ['1', 'true', 'sim'].includes(String(valor).toLowerCase())

export const config = {
  porta: Number(process.env.PORT ?? 3333),
  arquivoDados: process.env.ARQUIVO_DADOS ?? './dados/semeio.json',
  fusoHorario: process.env.FUSO_HORARIO ?? 'America/Fortaleza',
  origemPermitida: process.env.ORIGEM_PERMITIDA ?? 'http://localhost:5173',
  logArmazenamento: ativado(process.env.LOG_ARMAZENAMENTO ?? 'false'),
  somenteLeitura: ativado(process.env.SOMENTE_LEITURA ?? 'false'),
}
