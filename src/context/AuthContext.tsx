import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { guardarSessao, lerSessaoGuardada } from "../services/armazenamento";
import { autenticacao } from "../services/controlplus";
import type { CadastroUsuario, Usuario } from "../types/api";

// Guarda quem está logado e o token, e oferece entrar/cadastrar/sair para as telas.
// A sessão é salva no aparelho (ver services/armazenamento.ts) e descartada
// quando o token expira.

type Sessao = { token: string; expiraEm: string; usuario: Usuario };

type AuthValor = {
  sessao: Sessao | null;
  carregandoSessao: boolean; // true enquanto lê a sessão salva ao abrir o app
  entrar: (email: string, senha: string) => Promise<void>;
  cadastrar: (dados: CadastroUsuario) => Promise<void>;
  sair: () => void;
  atualizarUsuario: (usuario: Usuario) => void;
};

const AuthContext = createContext<AuthValor | null>(null);

export function sessaoValida(texto: string | null, agora: Date = new Date()): Sessao | null {
  if (!texto) return null;
  try {
    const sessao = JSON.parse(texto) as Sessao;
    if (!sessao.token || !sessao.usuario || new Date(sessao.expiraEm) <= agora) return null;
    return sessao;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sessao, setSessaoEstado] = useState<Sessao | null>(null);
  const [carregandoSessao, setCarregandoSessao] = useState(true);

  // Ao abrir o app, recupera a sessão salva (se ainda não expirou).
  useEffect(() => {
    lerSessaoGuardada().then((texto) => {
      setSessaoEstado(sessaoValida(texto));
      setCarregandoSessao(false);
    });
  }, []);

  function definirSessao(nova: Sessao | null) {
    setSessaoEstado(nova);
    guardarSessao(nova ? JSON.stringify(nova) : null);
  }

  async function entrar(email: string, senha: string) {
    const resposta = await autenticacao.entrar(email.trim(), senha);
    definirSessao({ token: resposta.token, expiraEm: resposta.expiraEm, usuario: resposta.usuario });
  }

  // Depois do cadastro já entra direto, sem pedir os dados de novo.
  async function cadastrar(dados: CadastroUsuario) {
    await autenticacao.cadastrar(dados);
    await entrar(dados.email, dados.senha);
  }

  function sair() {
    definirSessao(null);
  }

  // Depois de editar o perfil, a sessão passa a mostrar os dados novos.
  function atualizarUsuario(usuario: Usuario) {
    if (sessao) definirSessao({ ...sessao, usuario });
  }

  return (
    <AuthContext.Provider value={{ sessao, carregandoSessao, entrar, cadastrar, sair, atualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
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
