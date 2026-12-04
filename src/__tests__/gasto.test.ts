import { descreverGasto, economiaNaUnidade, gastoInicial, lerGasto, projecao } from "../utils/gasto";

describe("gasto com período", () => {
  it("lê valor e período do formulário", () => {
    expect(lerGasto({ valor: "120,00", periodoDias: "7" })).toEqual({ gastoValor: 120, gastoPeriodoDias: 7 });
    expect(lerGasto({ valor: "", periodoDias: "1" })).toEqual({ gastoValor: null, gastoPeriodoDias: 1 });
  });

  it("recusa valor ou período inválidos", () => {
    expect(lerGasto({ valor: "abc", periodoDias: "7" })).toHaveProperty("erro");
    expect(lerGasto({ valor: "10", periodoDias: "" })).toHaveProperty("erro");
    expect(lerGasto({ valor: "10", periodoDias: "0" })).toHaveProperty("erro");
    expect(lerGasto({ valor: "10", periodoDias: "400" })).toHaveProperty("erro");
  });

  it("descreve o gasto com o período", () => {
    expect(descreverGasto(120, 7)).toBe("R$ 120,00 por semana");
    expect(descreverGasto(10, 1)).toBe("R$ 10,00 por dia");
    expect(descreverGasto(300, 30)).toBe("R$ 300,00 por mês");
    expect(descreverGasto(25, 3)).toBe("R$ 25,00 a cada 3 dias");
  });

  it("projeta o gasto por semana, mês e ano", () => {
    const p = projecao(120, 7);
    expect(p.semana).toBeCloseTo(120);
    expect(p.mes).toBeCloseTo(514.29, 2);
    expect(p.ano).toBeCloseTo(6257.14, 2);
  });

  it("mostra a economia na unidade do gasto", () => {
    expect(economiaNaUnidade(240, 120, 7)).toBe("2 semanas");
    expect(economiaNaUnidade(120, 120, 7)).toBe("1 semana");
    expect(economiaNaUnidade(171.43, 120, 7)).toBe("1,4 semana");
    expect(economiaNaUnidade(75, 25, 3)).toBe("3 compras");
    expect(economiaNaUnidade(0, 0, 7)).toBeNull();
  });

  it("preenche o formulário com o gasto salvo (ou o antigo gasto diário)", () => {
    expect(gastoInicial(120, 7)).toEqual({ valor: "120,00", periodoDias: "7" });
    expect(gastoInicial(12.5, undefined)).toEqual({ valor: "12,50", periodoDias: "1" });
    expect(gastoInicial(null, null)).toEqual({ valor: "", periodoDias: "1" });
  });
});
