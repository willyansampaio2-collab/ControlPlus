import { sessaoValida } from "../context/AuthContext";

const usuario = { id: 1, nome: "Ana", email: "ana@example.com", metaDias: 30, dataInicio: "2026-12-01", vicio: "CIGARRO", vicioNome: "Cigarro e nicotina" };
const agora = new Date("2026-12-03T12:00:00Z");

describe("sessaoValida", () => {
  it("aceita sessão guardada que ainda não expirou", () => {
    const texto = JSON.stringify({ token: "abc", expiraEm: "2026-12-03T14:00:00Z", usuario });
    expect(sessaoValida(texto, agora)?.token).toBe("abc");
  });

  it("descarta sessão expirada, vazia ou corrompida", () => {
    expect(sessaoValida(JSON.stringify({ token: "abc", expiraEm: "2026-12-03T11:59:59Z", usuario }), agora)).toBeNull();
    expect(sessaoValida(null, agora)).toBeNull();
    expect(sessaoValida("{não é json", agora)).toBeNull();
  });
});
