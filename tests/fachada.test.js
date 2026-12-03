import { describe, expect, it } from 'vitest'
import { FachadaSemeio } from '../src/fachada/FachadaSemeio.js'

function resFalso() {
  const res = { statusCode: 200, corpo: undefined }
  res.status = (codigo) => {
    res.statusCode = codigo
    return res
  }
  res.json = (corpo) => {
    res.corpo = corpo
    return res
  }
  res.end = () => res
  return res
}

function criarFachada() {
  const servicos = {
    habitos: {
      listarAtivos: async () => [{ id: '1', nome: 'Ler' }],
      criar: async (dados) => ({ id: '2', ...dados }),
    },
    registros: {},
    dias: {},
    acompanhamento: {},
    backup: { exportar: async () => ({ habitos: [], registros: [], dias: [] }) },
  }
  return new FachadaSemeio(servicos)
}

describe('FachadaSemeio', () => {
  it('delega listarHabitos ao controlador', async () => {
    const res = resFalso()
    await criarFachada().listarHabitos({}, res)
    expect(res.statusCode).toBe(200)
    expect(res.corpo).toEqual([{ id: '1', nome: 'Ler' }])
  })

  it('criarHabito responde 201', async () => {
    const res = resFalso()
    await criarFachada().criarHabito({ body: { nome: 'Correr' } }, res)
    expect(res.statusCode).toBe(201)
    expect(res.corpo).toEqual({ id: '2', nome: 'Correr' })
  })

  it('delega exportarBackup', async () => {
    const res = resFalso()
    await criarFachada().exportarBackup({}, res)
    expect(res.corpo).toEqual({ habitos: [], registros: [], dias: [] })
  })

  it('não expõe os controladores', () => {
    const fachada = criarFachada()
    expect(fachada.habitos).toBeUndefined()
    expect(fachada.backup).toBeUndefined()
  })
})
