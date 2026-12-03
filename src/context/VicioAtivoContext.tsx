import { createContext, ReactNode, useContext, useState } from "react";

type Valor = { ativoId: number | null; escolher: (id: number | null) => void };

const VicioAtivoContext = createContext<Valor>({ ativoId: null, escolher: () => {} });

// Qual vício as telas mostram agora (null = o principal). Fica só na memória:
// ao abrir o app de novo, ele volta para o principal.
export function VicioAtivoProvider({ children }: { children: ReactNode }) {
  const [ativoId, escolher] = useState<number | null>(null);
  return <VicioAtivoContext.Provider value={{ ativoId, escolher }}>{children}</VicioAtivoContext.Provider>;
}

export function useVicioAtivo(): Valor {
  return useContext(VicioAtivoContext);
}
