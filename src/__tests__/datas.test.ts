import { formatarData, hojeIso } from "../utils/datas";

describe("datas", () => {
  it("gera a data local no formato da API", () => {
    expect(hojeIso(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });

  it("formata AAAA-MM-DD como DD/MM/AAAA", () => {
    expect(formatarData("2026-12-03")).toBe("03/12/2026");
  });
});
