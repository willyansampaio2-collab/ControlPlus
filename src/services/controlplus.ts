import { requisitar } from "./api";
import type {
  CadastroUsuario,
  DadosPerfil,
  LoginResponse,
  NovoProgresso,
  Progresso,
  ResumoProgresso,
  Usuario,
  VicioOpcao,
} from "../types/api";

// Uma função para cada rota da API usada pelo app.

export const autenticacao = {
  entrar: (email: string, senha: string) =>
    requisitar<LoginResponse>("/auth/login", { metodo: "POST", corpo: { email, senha } }),
  cadastrar: (dados: CadastroUsuario) =>
    requisitar<Usuario>("/usuarios", { metodo: "POST", corpo: dados }),
};

export const progressos = {
  listar: (token: string, usuarioId: number) =>
    requisitar<Progresso[]>(`/usuarios/${usuarioId}/progressos`, { token }),
  resumo: (token: string, usuarioId: number) =>
    requisitar<ResumoProgresso>(`/usuarios/${usuarioId}/progressos/resumo`, { token }),
  criar: (token: string, usuarioId: number, dados: NovoProgresso) =>
    requisitar<Progresso>(`/usuarios/${usuarioId}/progressos`, { metodo: "POST", corpo: dados, token }),
};

export const usuarios = {
  atualizar: (token: string, usuarioId: number, dados: DadosPerfil) =>
    requisitar<Usuario>(`/usuarios/${usuarioId}`, { metodo: "PUT", corpo: dados, token }),
  alterarSenha: (token: string, usuarioId: number, senhaAtual: string, novaSenha: string) =>
    requisitar<void>(`/usuarios/${usuarioId}/senha`, { metodo: "PUT", corpo: { senhaAtual, novaSenha }, token }),
};

export const vicios = {
  listar: () => requisitar<VicioOpcao[]>("/vicios"),
};
