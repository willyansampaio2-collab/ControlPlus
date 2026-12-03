import { quando, resumirPeriodo, serieSemana } from "../utils/estatisticas";
import type { Progresso } from "../types/api";

let id = 0;
const dia = (data: string, metaCumprida = true): Progresso => ({
  id: ++id, usuarioId: 1, data, metaCumprida, observacoes: null,
});

describe("resumirPeriodo", () => {
  it("conta só os dias desde o início do usuário", () => {
    const r = resumirPeriodo([dia("2026-12-02"), dia("2026-12-03")], 7, "2026-12-02", "2026-12-03");
    expect(r).toEqual({ dias: 7, diasLivres: 2, percentual: 100, variacao: null });
  });

  it("compara com o período anterior em pontos percentuais", () => {
    const registros = [dia("2026-11-26"), dia("2026-11-30"), dia("2026-12-01"), dia("2026-12-02"), dia("2026-12-03")];
    // Período atual: 01 a 03/12 (3 de 3 = 100%). Anterior: 28 a 30/11 (1 de 3 = 33%).
    const r = resumirPeriodo(registros, 3, "2026-11-01", "2026-12-03");
    expect(r.percentual).toBe(100);
    expect(r.variacao).toBe(100 - 33);
  });
});

describe("serieSemana", () => {
  it("devolve 7 dias terminando hoje, com o total acumulado", () => {
    const s = serieSemana([dia("2026-11-20"), dia("2026-12-02"), dia("2026-12-03", false)], "2026-12-03");
    expect(s.rotulos).toEqual(["Sex", "Sáb", "Dom", "Seg", "Ter", "Qua", "Qui"]);
    expect(s.valores).toEqual([1, 1, 1, 1, 1, 2, 2]);
  });
});

describe("quando", () => {
  it("usa Hoje, Ontem ou a data", () => {
    expect(quando("2026-12-03", "2026-12-03")).toBe("Hoje");
    expect(quando("2026-12-02", "2026-12-03")).toBe("Ontem");
    expect(quando("2026-11-20", "2026-12-03")).toBe("20/11/2026");
  });
});
