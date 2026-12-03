import { ApiError, requisitar } from "../services/api";
import { API_URL } from "../services/config";

// fetch falso: devolve a resposta informada e guarda a chamada para conferirmos.
function respostaFalsa(status: number, corpo?: unknown) {
  const fetchFalso = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    text: () => Promise.resolve(corpo === undefined ? "" : JSON.stringify(corpo)),
  });
  global.fetch = fetchFalso as unknown as typeof fetch;
  return fetchFalso;
}

describe("requisitar", () => {
  it("envia JSON e o token no header Authorization", async () => {
    const fetchFalso = respostaFalsa(200, { id: 1 });

    const dados = await requisitar<{ id: number }>("/usuarios/1/progressos", {
      metodo: "POST",
      corpo: { metaCumprida: true },
      token: "abc",
    });

    expect(dados).toEqual({ id: 1 });
    expect(fetchFalso).toHaveBeenCalledWith(`${API_URL}/usuarios/1/progressos`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer abc" },
      body: JSON.stringify({ metaCumprida: true }),
    });
  });

  it("transforma o ProblemDetail da API em ApiError com mensagem e campos", async () => {
    respostaFalsa(400, { status: 400, detail: "Confira os campos enviados", campos: { email: "Informe um e-mail válido" } });

    await expect(requisitar("/usuarios", { metodo: "POST", corpo: {} })).rejects.toMatchObject({
      status: 400,
      message: "Confira os campos enviados",
      campos: { email: "Informe um e-mail válido" },
    });
  });

  it("usa mensagem própria para 401 sem corpo (token ausente ou expirado)", async () => {
    respostaFalsa(401);
    await expect(requisitar("/usuarios")).rejects.toMatchObject({ status: 401, message: "Sessão expirada. Entre novamente." });
  });

  it("marca se o 401 veio de uma rota com token (só esse encerra a sessão)", async () => {
    respostaFalsa(401);
    await expect(requisitar("/gatilhos")).rejects.toMatchObject({ status: 401, comToken: false });
    respostaFalsa(401);
    await expect(requisitar("/usuarios/1", { token: "abc" })).rejects.toMatchObject({ status: 401, comToken: true });
  });

  it("aceita 204 sem corpo", async () => {
    respostaFalsa(204);
    await expect(requisitar("/usuarios/1", { metodo: "DELETE", token: "abc" })).resolves.toBeUndefined();
  });

  it("explica quando a API não está acessível", async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError("Network request failed")) as unknown as typeof fetch;
    const erro = await requisitar("/usuarios").catch((e: ApiError) => e);
    expect(erro).toBeInstanceOf(ApiError);
    expect((erro as ApiError).status).toBe(0);
  });
});
