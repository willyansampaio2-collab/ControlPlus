import { API_URL } from "./config";

// Erro padronizado: a API responde erros no formato ProblemDetail
// ({ status, detail, campos? }). Aqui ele vira uma exceção fácil de mostrar na tela.
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public campos: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Opcoes = {
  metodo?: "GET" | "POST" | "PUT" | "DELETE";
  corpo?: unknown;
  token?: string | null;
};

// Única função que fala com a rede. As telas não usam fetch diretamente.
export async function requisitar<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opcoes.corpo !== undefined) headers["Content-Type"] = "application/json";
  if (opcoes.token) headers.Authorization = `Bearer ${opcoes.token}`;

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method: opcoes.metodo ?? "GET",
      headers,
      body: opcoes.corpo !== undefined ? JSON.stringify(opcoes.corpo) : undefined,
    });
  } catch {
    throw new ApiError(0, "Não foi possível conectar à API. Confira se ela está rodando.");
  }

  if (resposta.status === 204) return undefined as T;

  const texto = await resposta.text();
  const dados = texto ? JSON.parse(texto) : undefined;

  if (!resposta.ok) {
    const mensagem =
      dados?.detail ?? (resposta.status === 401 ? "Sessão expirada. Entre novamente." : "Erro inesperado.");
    throw new ApiError(resposta.status, mensagem, dados?.campos ?? {});
  }
  return dados as T;
}
