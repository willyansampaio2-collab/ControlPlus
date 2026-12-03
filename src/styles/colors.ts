// Paleta do ControlPlus (modelo neon). As chaves antigas foram mantidas para
// não quebrar telas; os valores seguem o roxo do sistema com o ciano do modelo.
export const Colors = {
  background: "#05031A",

  backgroundSecondary: "#0C0830",

  card: "#120D3A",

  cardElevado: "#1A1350",

  primary: "#9D4EDD",

  primaryLight: "#C77DFF",

  // Rosa/magenta usado no item ativo da barra de abas e em destaques.
  magenta: "#E040FB",

  // Ciano do degradê dos botões e anéis.
  accent: "#22D3EE",

  azul: "#3B82F6",

  text: "#FFFFFF",

  textSecondary: "#B9B4D9",

  glow: "#A855F7",

  border: "#2A2468",

  success: "#22C55E",

  error: "#F43F5E",

  amarelo: "#FACC15",

  laranja: "#FB923C",
};

// Degradês prontos (expo-linear-gradient).
export const Degrades = {
  botao: ["#8B2CF5", "#5B4BFF", "#22C3EE"] as const,
  anel: ["#22D3EE", "#7C3AED", "#E040FB"] as const,
  barra: ["#A855F7", "#22D3EE"] as const,
  barraRosa: ["#A855F7", "#E040FB"] as const,
};
