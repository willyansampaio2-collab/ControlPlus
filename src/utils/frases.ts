// Frases fixas; a frase muda a cada dia do ano.
const FRASES = [
  "Pequenas escolhas diárias transformam destinos.",
  "Um dia de cada vez. Hoje é o que importa.",
  "Recair não apaga o caminho que você já fez.",
  "Você é mais forte do que a vontade de agora.",
  "Cada dia registrado é uma prova do seu compromisso.",
  "Progresso, não perfeição.",
  "A vontade passa. A conquista fica.",
  "Respire fundo: a vontade dura minutos, o orgulho dura dias.",
  "Seu eu de amanhã agradece o que você faz hoje.",
  "Não conte os dias. Faça os dias contarem.",
  "Coragem é continuar mesmo quando ninguém está vendo.",
  "Você não precisa ser perfeito, só precisa continuar.",
];

export function fraseDoDia(data: Date = new Date()): string {
  const inicioDoAno = new Date(data.getFullYear(), 0, 0).getTime();
  const diaDoAno = Math.floor((data.getTime() - inicioDoAno) / 86_400_000);
  return FRASES[diaDoAno % FRASES.length];
}
