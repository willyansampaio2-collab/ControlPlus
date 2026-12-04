import { readFileSync } from "fs";
import { join } from "path";
import { ICONES, VICIOS_PADRAO } from "../utils/catalogoVicios";

// A lista que o app mostra antes da API responder precisa ser igual ao enum Vicio
// do backend; senão o cadastro enviaria um código que a API não conhece.
describe("catálogo de vícios embutido no app", () => {
  const java = readFileSync(join(__dirname, "../../backend/src/main/java/br/edu/controlplus/model/Vicio.java"), "utf8");
  const doBackend = [...java.matchAll(/^\s+([A-Z_]+)\("([^"]+)"\)/gm)].map((m) => ({ codigo: m[1], nome: m[2] }));

  it("tem os mesmos códigos e nomes do enum Vicio, na mesma ordem", () => {
    expect(doBackend.length).toBeGreaterThan(0);
    expect(VICIOS_PADRAO).toEqual(doBackend);
  });

  it("cada vício tem ícone", () => {
    for (const v of VICIOS_PADRAO) expect(ICONES[v.codigo]).toBeDefined();
  });
});
