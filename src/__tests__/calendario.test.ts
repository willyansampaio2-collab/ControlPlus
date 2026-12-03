import { fraseDoDia } from "../utils/frases";
import { montarMes, somarMeses } from "../utils/calendario";

describe("montarMes", () => {
  it("começa dezembro de 2026 numa terça e fecha a grade em semanas de 7 dias", () => {
    const semanas = montarMes(2026, 11);
    expect(semanas[0].slice(0, 2)).toEqual([null, null]); // domingo e segunda vazios
    expect(semanas[0][2]).toEqual({ dia: 1, iso: "2026-12-01" });
    expect(semanas.every((s) => s.length === 7)).toBe(true);
    expect(semanas.flat().filter(Boolean)).toHaveLength(31);
  });

  it("considera 29 dias em fevereiro de ano bissexto", () => {
    expect(montarMes(2028, 1).flat().filter(Boolean)).toHaveLength(29);
  });
});

describe("somarMeses", () => {
  it("vira o ano nos dois sentidos", () => {
    expect(somarMeses(2026, 11, 1)).toEqual({ ano: 2027, mes: 0 });
    expect(somarMeses(2026, 0, -1)).toEqual({ ano: 2025, mes: 11 });
  });
});

describe("fraseDoDia", () => {
  it("é a mesma frase o dia inteiro", () => {
    expect(fraseDoDia(new Date(2026, 11, 3, 0, 1))).toBe(fraseDoDia(new Date(2026, 11, 3, 23, 59)));
  });
});
