import type { EstadoMascote } from "./tipos";

// Poses do Companheiro ControlPlus (imagens renderizadas, WebP com transparência,
// 434 x 551 px, mesmo enquadramento e mesma linha do chão nas três).
// - feliz e triste: recortadas da arte de referência aprovada pelo Willyan;
// - neutro: derivada da pose feliz, com o rosto do visor redesenhado (olhos abertos).
// Não são um modelo 3D: a sensação de profundidade vem da animação em CompanheiroAnimado.
export const POSES: Record<EstadoMascote, number> = {
  neutral: require("../../assets/images/mascote/companheiro-neutro.webp"),
  happy: require("../../assets/images/mascote/companheiro-feliz.webp"),
  sad: require("../../assets/images/mascote/companheiro-triste.webp"),
};

export const PROPORCAO_POSE = 434 / 551; // largura / altura

export const DESCRICAO_POSE: Record<EstadoMascote, string> = {
  neutral: "Companheiro ControlPlus, um robô com o símbolo C+, acenando",
  happy: "Companheiro ControlPlus comemorando com o braço levantado",
  sad: "Companheiro ControlPlus sentado, com expressão preocupada",
};
