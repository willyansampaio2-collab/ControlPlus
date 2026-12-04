import { calcularGamificacao, contarGatilhos, inicioSemRecaida, nivelDoXp, PONTOS } from "../utils/gamificacao";
import type { Progresso } from "../types/api";

let id = 0;
const dia = (data: string, metaCumprida = true, gatilho: string | null = null, acompanhamentoId = 1): Progresso => ({
  id: ++id, usuarioId: 1, acompanhamentoId, data, metaCumprida, observacoes: null, gatilho,
});

describe("calcularGamificacao", () => {
  it("sem registros não tem pontos nem conquistas", () => {
    const g = calcularGamificacao([], 30);
    expect(g.pontos).toBe(0);
    expect(g.eventos).toEqual([]);
    expect(g.conquistas.every((c) => !c.desbloqueada)).toBe(true);
  });

  it("soma pontos dos dias e das conquistas desbloqueadas", () => {
    const g = calcularGamificacao([dia("2026-12-01"), dia("2026-12-02"), dia("2026-12-03")], 30);
    const desbloqueadas = g.conquistas.filter((c) => c.desbloqueada).map((c) => c.id);
    expect(desbloqueadas).toEqual(["PRIMEIRO_REGISTRO", "SEQUENCIA_3"]);
    expect(g.pontos).toBe(3 * PONTOS.diaSemRecaida + 50 + 50);
    expect(g.nivel).toMatchObject({ numero: 2, titulo: "Determinado" });
    expect(g.sequenciaAtual).toBe(3);
    expect(g.eventos[0].data).toBe("2026-12-03");
  });

  it("recaída e dia sem registro quebram a sequência", () => {
    const g = calcularGamificacao(
      [dia("2026-12-01"), dia("2026-12-02", false), dia("2026-12-03"), dia("2026-12-05"), dia("2026-12-06")],
      30,
    );
    expect(g.sequenciaAtual).toBe(2);
    const tres = g.conquistas.find((c) => c.id === "SEQUENCIA_3");
    expect(tres).toMatchObject({ desbloqueada: false, atual: 2 });
  });

  it("registra a meta concluída uma única vez, no dia em que foi atingida", () => {
    const g = calcularGamificacao([dia("2026-12-01"), dia("2026-12-02"), dia("2026-12-03")], 2);
    const metas = g.eventos.filter((e) => e.tipo === "meta");
    expect(metas).toHaveLength(1);
    expect(metas[0].data).toBe("2026-12-02");
  });

  it("não depende da ordem em que a API devolve os registros", () => {
    const registros = [dia("2026-12-03"), dia("2026-12-01"), dia("2026-12-02")];
    expect(calcularGamificacao(registros, 30).pontos).toBe(calcularGamificacao([...registros].reverse(), 30).pontos);
  });

  it("meta concluída também é uma conquista com XP", () => {
    const g = calcularGamificacao([dia("2026-12-01"), dia("2026-12-02")], 2);
    expect(g.conquistas.find((c) => c.id === "META_CONCLUIDA")).toMatchObject({ desbloqueada: true, data: "2026-12-02" });
  });
});

describe("vários vícios", () => {
  it("cada vício tem a própria sequência", () => {
    // Recaída no vício 2 não quebra a sequência do vício 1.
    const g = calcularGamificacao(
      [dia("2026-12-01"), dia("2026-12-02"), dia("2026-12-02", false, null, 2), dia("2026-12-03")],
      30,
      new Map([[1, "Cigarro"], [2, "Álcool"]]),
    );
    expect(g.sequenciaAtual).toBe(3);
    expect(g.conquistas.find((c) => c.id === "SEQUENCIA_3")?.desbloqueada).toBe(true);
    expect(g.eventos.some((e) => e.titulo === "Recaída registrada · Álcool")).toBe(true);
  });

  it("a meta vale quando um dos vícios chega nela", () => {
    const g = calcularGamificacao([dia("2026-12-01", true, null, 1), dia("2026-12-01", true, null, 2)], 2);
    expect(g.conquistas.find((c) => c.id === "META_CONCLUIDA")?.desbloqueada).toBe(false);
  });
});

describe("nivelDoXp", () => {
  it("começa no nível 1 e mostra o quanto falta", () => {
    expect(nivelDoXp(0)).toMatchObject({ numero: 1, xpNoNivel: 0, xpParaProximo: 100, percentual: 0 });
    expect(nivelDoXp(175)).toMatchObject({ numero: 2, xpNoNivel: 75, xpParaProximo: 150, percentual: 50 });
  });

  it("o último nível fica completo", () => {
    expect(nivelDoXp(99_999)).toMatchObject({ titulo: "Lenda", xpParaProximo: null, percentual: 100 });
  });
});

describe("inicioSemRecaida e contarGatilhos", () => {
  it("conta a partir do dia seguinte à última recaída", () => {
    const registros = [dia("2026-11-28", false), dia("2026-11-29"), dia("2026-11-30", false), dia("2026-12-01")];
    expect(inicioSemRecaida(registros)).toBe("2026-12-01");
    expect(inicioSemRecaida([dia("2026-12-31", false)])).toBe("2027-01-01");
  });

  it("sem recaída, conta desde a 0h do primeiro registro (não da criação da conta)", () => {
    expect(inicioSemRecaida([dia("2026-12-04")])).toBe("2026-12-04");
    expect(inicioSemRecaida([dia("2026-12-04"), dia("2026-12-02"), dia("2026-12-03")])).toBe("2026-12-02");
  });

  it("sem registros, o contador não começa", () => {
    expect(inicioSemRecaida([])).toBeNull();
  });

  it("agrupa os gatilhos das recaídas", () => {
    const registros = [dia("2026-12-01", false, "ESTRESSE"), dia("2026-12-02", false, "TEDIO"), dia("2026-12-03", false, "ESTRESSE")];
    expect(contarGatilhos(registros)).toEqual([{ codigo: "ESTRESSE", vezes: 2 }, { codigo: "TEDIO", vezes: 1 }]);
  });
});
