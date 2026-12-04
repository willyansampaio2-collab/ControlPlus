import type { Acompanhamento, Progresso } from "../types/api";
import { calcularGamificacao } from "../utils/gamificacao";
import { chaveVicioAtivo, escolherAtivo, eventosDoVicio, lerIdGuardado } from "../utils/vicioAtivo";

const resumo = { usuarioId: 1, totalRegistros: 0, diasCumpridos: 0, sequenciaAtual: 0, melhorSequencia: 0, metaDias: 30,
  percentualMeta: 0, metaAtingida: false, economia: null, acompanhamentoId: null };
const vicio = (id: number, principal = false): Acompanhamento => ({
  id, vicio: "CIGARRO", nome: `Vício ${id}`, gastoDiario: null, gastoValor: null, gastoPeriodoDias: 1, dataInicio: "2026-11-01", principal, resumo,
});
let n = 0;
const dia = (data: string, acompanhamentoId: number): Progresso => ({
  id: ++n, usuarioId: 1, acompanhamentoId, data, metaCumprida: true, observacoes: null,
});

describe("escolherAtivo", () => {
  const lista = [vicio(10, true), vicio(20)];

  it("usa o vício escolhido", () => {
    expect(escolherAtivo(lista, 20)?.id).toBe(20);
  });

  it("sem escolha, ou com um vício que foi removido, volta para o principal", () => {
    expect(escolherAtivo(lista, null)?.id).toBe(10);
    expect(escolherAtivo(lista, 99)?.id).toBe(10);
  });

  it("enquanto a lista não chegou, não há vício ativo", () => {
    expect(escolherAtivo(null, 20)).toBeNull();
  });
});

describe("preferência guardada", () => {
  it("cada usuário tem a própria chave", () => {
    expect(chaveVicioAtivo(1)).not.toBe(chaveVicioAtivo(2));
  });

  it("lê ids válidos e ignora o resto", () => {
    expect(lerIdGuardado("20")).toBe(20);
    expect(lerIdGuardado("")).toBeNull();
    expect(lerIdGuardado(null)).toBeNull();
    expect(lerIdGuardado("abc")).toBeNull();
    expect(lerIdGuardado("-3")).toBeNull();
  });
});

describe("eventosDoVicio", () => {
  // Dois vícios: o 10 com três dias (desbloqueia conquistas) e o 20 com um dia.
  const eventos = calcularGamificacao(
    [dia("2026-12-01", 10), dia("2026-12-02", 10), dia("2026-12-03", 10), dia("2026-12-03", 20)],
    30,
  ).eventos;

  it("mostra só os registros do vício ativo, mantendo as conquistas da conta", () => {
    const doVinte = eventosDoVicio(eventos, 20);
    const registros = doVinte.filter((e) => e.tipo === "progresso" || e.tipo === "recaida");
    expect(registros).toHaveLength(1);
    expect(registros[0].acompanhamentoId).toBe(20);
    expect(doVinte.some((e) => e.tipo === "conquista")).toBe(true);
  });

  it("sem vício ativo (um vício só), mostra tudo", () => {
    expect(eventosDoVicio(eventos, null)).toEqual(eventos);
  });
});
