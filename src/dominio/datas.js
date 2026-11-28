import { ErroDeValidacao } from './erros.js'

const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/
const REGEX_MES = /^\d{4}-(0[1-9]|1[0-2])$/
const pad = (n) => String(n).padStart(2, '0')

function separarData(data) {
  const [ano, mes, dia] = data.split('-').map(Number)
  return { ano, mes, dia }
}

export function ehDataValida(data) {
  if (typeof data !== 'string' || !REGEX_DATA.test(data)) return false
  const { ano, mes, dia } = separarData(data)
  return (
    new Date(Date.UTC(ano, mes - 1, dia)).toISOString().slice(0, 10) === data
  )
}

export function ehMesValido(mes) {
  return typeof mes === 'string' && REGEX_MES.test(mes)
}

export function exigirData(data) {
  if (!ehDataValida(data)) throw new ErroDeValidacao('Data inválida.')
}

export function exigirMes(mes) {
  if (!ehMesValido(mes)) {
    throw new ErroDeValidacao('Mês inválido. Use o formato AAAA-MM.')
  }
}

export function mesDe(data) {
  return data.slice(0, 7)
}

export function somarDias(data, quantidade) {
  const { ano, mes, dia } = separarData(data)
  return new Date(Date.UTC(ano, mes - 1, dia + quantidade))
    .toISOString()
    .slice(0, 10)
}

export function diasDoMes(mes) {
  const [ano, m] = mes.split('-').map(Number)
  const total = new Date(Date.UTC(ano, m, 0)).getUTCDate()
  return Array.from({ length: total }, (_, i) => `${mes}-${pad(i + 1)}`)
}