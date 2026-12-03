import { describe, expect, it } from 'vitest'
import { ArmazenamentoEmMemoria } from '../src/armazenamento/ArmazenamentoEmMemoria.js'
import { LIMITE_MOMENTO } from '../src/dominio/DiaRegistro.js'
import { ValidadorDeData } from '../src/dominio/ValidadorDeData.js'
import { ServicoDias } from '../src/servicos/ServicoDias.js'

const relogio = { hoje: () => '2026-10-20' }
const DIA = '2026-10-15'

function montar() {
  const armazenamento = new ArmazenamentoEmMemoria()
  return {
    armazenamento,
    servico: new ServicoDias(armazenamento, new ValidadorDeData(relogio)),
  }
}

describe('buscar', () => {
  it('devolve um dia vazio quando nada foi salvo', async () => {
    const { servico } = montar()
    expect(await servico.buscar(DIA)).toEqual({
      data: DIA,
      momento: '',
      humor: null,
    })
  })
})

describe('salvar', () => {
  it('salva o momento e o humor', async () => {
    const { servico } = montar()
    await servico.salvar(DIA, { momento: 'Almoço em família', humor: 4 })
    expect(await servico.buscar(DIA)).toEqual({
      data: DIA,
      momento: 'Almoço em família',
      humor: 4,
    })
  })

  it('substitui o registro do mesmo dia em vez de duplicar', async () => {
    const { servico, armazenamento } = montar()
    await servico.salvar(DIA, { momento: 'Primeiro', humor: 2 })
    await servico.salvar(DIA, { momento: 'Segundo', humor: 5 })
    expect(await armazenamento.listarDiasEntre(DIA, DIA)).toHaveLength(1)
    expect((await servico.buscar(DIA)).momento).toBe('Segundo')
  })

  it('tira os espaços das pontas do momento', async () => {
    const { servico } = montar()
    await servico.salvar(DIA, { momento: '  Caminhada  ', humor: null })
    expect((await servico.buscar(DIA)).momento).toBe('Caminhada')
  })

  it('aceita só o texto, com humor vazio', async () => {
    const { servico } = montar()
    await servico.salvar(DIA, { momento: 'Leitura', humor: null })
    expect((await servico.buscar(DIA)).humor).toBeNull()
  })

  it('aceita só o humor, sem texto', async () => {
    const { servico } = montar()
    await servico.salvar(DIA, { momento: '', humor: 3 })
    expect(await servico.buscar(DIA)).toEqual({
      data: DIA,
      momento: '',
      humor: 3,
    })
  })

  it('apaga o registro quando texto e humor ficam vazios', async () => {
    const { servico, armazenamento } = montar()
    await servico.salvar(DIA, { momento: 'Algo', humor: 3 })
    await servico.salvar(DIA, { momento: '   ', humor: null })
    expect(await armazenamento.listarDiasEntre(DIA, DIA)).toHaveLength(0)
  })

  it.each([0, 6, 2.5, '3'])('recusa o humor %s', async (humor) => {
    const { servico } = montar()
    await expect(servico.salvar(DIA, { momento: 'x', humor })).rejects.toThrow(
      'O humor deve ser um número de 1 a 5.',
    )
  })

  it('aceita o momento no limite de caracteres', async () => {
    const { servico } = montar()
    await servico.salvar(DIA, { momento: 'a'.repeat(LIMITE_MOMENTO), humor: null })
    expect((await servico.buscar(DIA)).momento).toHaveLength(LIMITE_MOMENTO)
  })

  it('recusa o momento acima do limite', async () => {
    const { servico } = montar()
    await expect(
      servico.salvar(DIA, { momento: 'a'.repeat(LIMITE_MOMENTO + 1), humor: null }),
    ).rejects.toThrow(`O momento deve ter até ${LIMITE_MOMENTO} caracteres.`)
  })

  it('recusa dia futuro', async () => {
    const { servico } = montar()
    await expect(
      servico.salvar('2026-10-21', { momento: 'x', humor: 3 }),
    ).rejects.toThrow('Não é possível marcar um dia futuro.')
  })

  it('aceita um dia do mês anterior', async () => {
    const { servico } = montar()
    await servico.salvar('2026-09-30', { momento: 'x', humor: 3 })
    expect((await servico.buscar('2026-09-30')).humor).toBe(3)
  })

  it('recusa um dia fora dos últimos 365 dias', async () => {
    const { servico } = montar()
    await expect(
      servico.salvar('2025-10-19', { momento: 'x', humor: 3 }),
    ).rejects.toThrow('Só é possível consultar e editar os últimos 365 dias.')
  })
})