import { requisitar } from "./api";
import type {
  Acompanhamento,
  CadastroUsuario,
  ConquistaApi,
  DadosPerfil,
  GatilhoOpcao,
  LoginResponse,
  NovoAcompanhamento,
  NovoProgresso,
  Progresso,
  ResumoProgresso,
  Usuario,
  VicioOpcao,
} from "../types/api";

// Uma função para cada rota da API usada pelo app.

const filtro = (acompanhamentoId?: number) => (acompanhamentoId ? `?acompanhamento=${acompanhamentoId}` : "");

export const autenticacao = {
  entrar: (email: string, senha: string) =>
    requisitar<LoginResponse>("/auth/login", { metodo: "POST", corpo: { email, senha } }),
  cadastrar: (dados: CadastroUsuario) =>
    requisitar<Usuario>("/usuarios", { metodo: "POST", corpo: dados }),
};

export const progressos = {
  // Sem acompanhamentoId: registros de todos os vícios / resumo do principal.
  listar: (token: string, usuarioId: number, acompanhamentoId?: number) =>
    requisitar<Progresso[]>(`/usuarios/${usuarioId}/progressos${filtro(acompanhamentoId)}`, { token }),
  resumo: (token: string, usuarioId: number, acompanhamentoId?: number) =>
    requisitar<ResumoProgresso>(`/usuarios/${usuarioId}/progressos/resumo${filtro(acompanhamentoId)}`, { token }),
  criar: (token: string, usuarioId: number, dados: NovoProgresso) =>
    requisitar<Progresso>(`/usuarios/${usuarioId}/progressos`, { metodo: "POST", corpo: dados, token }),
};

export const usuarios = {
  atualizar: (token: string, usuarioId: number, dados: DadosPerfil) =>
    requisitar<Usuario>(`/usuarios/${usuarioId}`, { metodo: "PUT", corpo: dados, token }),
  alterarSenha: (token: string, usuarioId: number, senhaAtual: string, novaSenha: string) =>
    requisitar<void>(`/usuarios/${usuarioId}/senha`, { metodo: "PUT", corpo: { senhaAtual, novaSenha }, token }),
};

export const acompanhamentos = {
  listar: (token: string, usuarioId: number) =>
    requisitar<Acompanhamento[]>(`/usuarios/${usuarioId}/acompanhamentos`, { token }),
  criar: (token: string, usuarioId: number, dados: NovoAcompanhamento) =>
    requisitar<Acompanhamento>(`/usuarios/${usuarioId}/acompanhamentos`, { metodo: "POST", corpo: dados, token }),
  atualizar: (token: string, usuarioId: number, id: number, dados: NovoAcompanhamento) =>
    requisitar<Acompanhamento>(`/usuarios/${usuarioId}/acompanhamentos/${id}`, { metodo: "PUT", corpo: dados, token }),
  excluir: (token: string, usuarioId: number, id: number) =>
    requisitar<void>(`/usuarios/${usuarioId}/acompanhamentos/${id}`, { metodo: "DELETE", token }),
};

export const conquistas = {
  listar: (token: string, usuarioId: number) =>
    requisitar<ConquistaApi[]>(`/usuarios/${usuarioId}/conquistas`, { token }),
};

export const gatilhos = {
  listar: () => requisitar<GatilhoOpcao[]>("/gatilhos"),
};

export const vicios = {
  listar: () => requisitar<VicioOpcao[]>("/vicios"),
};
