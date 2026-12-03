import { formatarMoeda, lerMoeda } from "../utils/moeda";

describe("moeda", () => {
  it("formata em reais", () => {
    expect(formatarMoeda(0)).toBe("R$ 0,00");
    expect(formatarMoeda(1234.5)).toBe("R$ 1.234,50");
  });

  it("lê o que a pessoa digita", () => {
    expect(lerMoeda("12,50")).toBe(12.5);
    expect(lerMoeda("R$ 1.000,00")).toBe(1000);
    expect(lerMoeda("7.5")).toBe(7.5);
    expect(lerMoeda("  ")).toBeNull();
    expect(lerMoeda("abc")).toBeNaN();
    expect(lerMoeda("-3")).toBeNaN();
  });
});
