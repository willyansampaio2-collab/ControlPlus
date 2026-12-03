import { calcularGamificacao, PONTOS } from "../utils/gamificacao";
import type { Progresso } from "../types/api";

let id = 0;
const dia = (data: string, metaCumprida = true): Progresso => ({
  id: ++id, usuarioId: 1, data, metaCumprida, observacoes: null,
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
    expect(desbloqueadas).toEqual(["primeiro-registro", "sequencia-3"]);
    expect(g.pontos).toBe(3 * PONTOS.diaSemRecaida + 2 * PONTOS.conquista);
    expect(g.sequenciaAtual).toBe(3);
    expect(g.eventos[0].data).toBe("2026-12-03");
  });

  it("recaída e dia sem registro quebram a sequência", () => {
    const g = calcularGamificacao(
      [dia("2026-12-01"), dia("2026-12-02", false), dia("2026-12-03"), dia("2026-12-05"), dia("2026-12-06")],
      30,
    );
    expect(g.sequenciaAtual).toBe(2);
    const tres = g.conquistas.find((c) => c.id === "sequencia-3");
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
});
