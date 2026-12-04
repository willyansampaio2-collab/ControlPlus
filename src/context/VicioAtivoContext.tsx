import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { guardarPreferencia, lerPreferencia } from "../services/armazenamento";
import { chaveVicioAtivo, lerIdGuardado } from "../utils/vicioAtivo";
import { useAuth } from "./AuthContext";

type Valor = { ativoId: number | null; escolher: (id: number | null) => void };

const VicioAtivoContext = createContext<Valor>({ ativoId: null, escolher: () => {} });

// Qual vício as telas mostram agora (null = o principal).
// A escolha fica guardada no aparelho, por usuário: no PWA o navegador costuma
// recarregar a página ao voltar para o app, e antes disso a tela voltava para o
// vício principal, como se a troca não tivesse acontecido.
export function VicioAtivoProvider({ children }: { children: ReactNode }) {
  const { sessao } = useAuth();
  const usuarioId = sessao?.usuario.id ?? null;
  // O id do usuário junto evita mostrar, por um instante, a escolha de outra conta.
  const [estado, setEstado] = useState<{ usuarioId: number | null; ativoId: number | null }>({ usuarioId: null, ativoId: null });

  useEffect(() => {
    if (usuarioId === null) return;
    let vivo = true;
    lerPreferencia(chaveVicioAtivo(usuarioId)).then((texto) => {
      // Se a pessoa já trocou de vício enquanto a leitura acontecia, vale a troca.
      if (vivo) setEstado((atual) => (atual.usuarioId === usuarioId ? atual : { usuarioId, ativoId: lerIdGuardado(texto) }));
    });
    return () => {
      vivo = false;
    };
  }, [usuarioId]);

  const escolher = useCallback(
    (id: number | null) => {
      setEstado({ usuarioId, ativoId: id });
      if (usuarioId !== null) guardarPreferencia(chaveVicioAtivo(usuarioId), id === null ? "" : String(id));
    },
    [usuarioId],
  );

  const ativoId = estado.usuarioId === usuarioId ? estado.ativoId : null;
  return <VicioAtivoContext.Provider value={{ ativoId, escolher }}>{children}</VicioAtivoContext.Provider>;
}

export function useVicioAtivo(): Valor {
  return useContext(VicioAtivoContext);
}
