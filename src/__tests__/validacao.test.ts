import { validarCadastro, validarLogin } from "../utils/validacao";

const cadastroOk = {
  nome: "Ana",
  email: "ana@example.com",
  senha: "segredo1",
  confirmarSenha: "segredo1",
  metaDias: "30",
};

describe("validarLogin", () => {
  it("aceita e-mail e senha válidos", () => {
    expect(validarLogin("ana@example.com", "segredo1")).toBeNull();
  });

  it.each([
    ["", "segredo1", "Preencha todos os campos."],
    ["ana@", "segredo1", "Digite um e-mail válido."],
    ["ana@example.com", "123", "A senha deve ter pelo menos 6 caracteres."],
  ])("rejeita %p / %p", (email, senha, erro) => {
    expect(validarLogin(email, senha)).toBe(erro);
  });
});

describe("validarCadastro", () => {
  it("aceita um cadastro completo", () => {
    expect(validarCadastro(cadastroOk)).toBeNull();
  });

  it("exige senhas iguais", () => {
    expect(validarCadastro({ ...cadastroOk, confirmarSenha: "outra123" })).toBe("As senhas não coincidem.");
  });

  it.each(["0", "-3", "abc", "2.5"])("rejeita meta %p", (metaDias) => {
    expect(validarCadastro({ ...cadastroOk, metaDias })).toBe(
      "A meta deve ser um número de dias maior que zero.",
    );
  });

  it("respeita o limite de 72 caracteres da senha (BCrypt na API)", () => {
    const longa = "a".repeat(73);
    expect(validarCadastro({ ...cadastroOk, senha: longa, confirmarSenha: longa })).toBe(
      "A senha deve ter no máximo 72 caracteres.",
    );
  });
});
