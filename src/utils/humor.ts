import type { Humor } from "../types/api";

// Humor do dia: o emoji é o que aparece no registro e no histórico.
export const HUMORES: { valor: Humor; emoji: string; rotulo: string }[] = [
  { valor: "OTIMO", emoji: "😄", rotulo: "Ótimo" },
  { valor: "BEM", emoji: "🙂", rotulo: "Bem" },
  { valor: "NEUTRO", emoji: "😐", rotulo: "Neutro" },
  { valor: "MAL", emoji: "😕", rotulo: "Mal" },
  { valor: "PESSIMO", emoji: "😣", rotulo: "Péssimo" },
];

export function emojiDoHumor(humor: Humor | null | undefined): string | null {
  return HUMORES.find((h) => h.valor === humor)?.emoji ?? null;
}
