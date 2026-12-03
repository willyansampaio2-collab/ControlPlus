import { createContext, ReactNode, useContext, useState } from "react";
import { autenticacao } from "../services/controlplus";
import type { CadastroUsuario, Usuario } from "../types/api";

// Guarda quem está logado e o token, e oferece entrar/cadastrar/sair para as telas.
// A sessão fica só na memória: ao fechar o app é preciso entrar de novo.
// (Persistir o token com expo-secure-store é uma melhoria planejada.)

type Sessao = { token: string; usuario: Usuario };

type AuthValor = {
  sessao: Sessao | null;
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (dados: CadastroUsuario) => Promise<void>;
  sair: () => void;
};

const AuthContext = createContext<AuthValor | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessao] = useState<Sessao | null>(null);

  async function entrar(email: string, senha: string) {
    const resposta = await autenticacao.entrar(email.trim(), senha);
    setSessao({ token: resposta.token, usuario: resposta.usuario });
  }

  // Depois do cadastro já entra direto, sem pedir os dados de novo.
  async function cadastrar(dados: CadastroUsuario) {
    await autenticacao.cadastrar(dados);
    await entrar(dados.email, dados.senha);
  }

  function sair() {
    setSessao(null);
  }

  return <AuthContext.Provider value={{ sessao, entrar, cadastrar, sair }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValor {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return valor;
}

// Para telas que só abrem com login (as abas garantem isso).
export function useSessao(): Sessao {
  const { sessao } = useAuth();
  if (!sessao) throw new Error("Tela protegida aberta sem sessão");
  return sessao;
}
