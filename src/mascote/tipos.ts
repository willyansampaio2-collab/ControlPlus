import type { Humor } from "../types/api";

// Tipos do Companheiro ControlPlus (o mascote C+).
//
// Separação importante: o estado VISUAL do mascote não é histórico do usuário.
// Ele é derivado de um registro que a API já confirmou e some quando o usuário
// fecha a reação. Nada aqui é salvo no banco nem no aparelho.

// Expressões que existem hoje. Novas (ex.: "orgulhoso", "dormindo") entram aqui,
// ganham um asset em assets.ts e uma animação em CompanheiroAnimado.tsx.
export type EstadoMascote = "neutral" | "happy" | "sad";

// Tipo de evento que faz o mascote reagir. Hoje só o registro do dia:
// progresso (metaCumprida = true) ou recaída (metaCumprida = false).
// Futuro: "goal" (meta concluída), "achievement", "level-up"...
export type TipoEventoMascote = "progress" | "relapse";

// O que o app SABE sobre o registro recém-salvo. Todos os campos são opcionais:
// a mensagem só usa o que existir, para nunca afirmar algo que o sistema não tem.
export type ContextoRegistro = {
  progressoId?: number; // id devolvido pela API (evita reação duplicada)
  primeiroRegistro?: boolean; // era o primeiro registro do usuário
  sequencia?: number; // dias seguidos do vício depois deste registro
  sequenciaAnterior?: number; // dias seguidos antes deste registro
  subiuDeNivel?: boolean;
  concluiuMeta?: boolean; // a API devolveu a conquista META_CONCLUIDA
  novasConquistas?: number;
  humor?: Humor | null;
};

export function estadoDoEvento(tipo: TipoEventoMascote): EstadoMascote {
  return tipo === "progress" ? "happy" : "sad";
}
