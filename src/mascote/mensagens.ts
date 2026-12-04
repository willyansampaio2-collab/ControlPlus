import type { ContextoRegistro, TipoEventoMascote } from "./tipos";

export type MensagemMascote = { titulo: string; texto: string };

// Regra fundamental: o mascote acolhe e incentiva. Nenhuma mensagem pode culpar,
// envergonhar, ameaçar ou julgar (há um teste que procura palavras proibidas).

export const MENSAGENS_PROGRESSO: readonly MensagemMascote[] = [
  { titulo: "Excelente!", texto: "Você está evoluindo!" },
  { titulo: "Mais um dia vencido!", texto: "Mais um passo na direção dos seus objetivos!" },
  { titulo: "Muito bem!", texto: "Seu esforço está fazendo a diferença!" },
  { titulo: "Continue assim!", texto: "Sua consistência está crescendo!" },
];

export const MENSAGENS_RECAIDA: readonly MensagemMascote[] = [
  { titulo: "Tudo bem.", texto: "Um momento difícil não apaga sua evolução." },
  { titulo: "Não desista!", texto: "Você pode recomeçar. Vamos dar o próximo passo." },
  { titulo: "Obrigado pela sinceridade.", texto: "O importante é reconhecer e continuar tentando." },
  { titulo: "Estou com você.", texto: "Sua jornada não termina por causa de um tropeço." },
];

// Escolhe a mensagem pelo contexto do registro. A ordem vai do mais específico ao
// mais genérico. Sem contexto específico, a variação usa o id do registro: assim a
// mensagem muda de um dia para o outro, mas não "pisca" a cada nova renderização.
export function escolherMensagem(tipo: TipoEventoMascote, contexto: ContextoRegistro = {}): MensagemMascote {
  const { sequencia = 0, sequenciaAnterior = 0 } = contexto;

  if (tipo === "progress") {
    if (contexto.concluiuMeta) return { titulo: "Meta concluída!", texto: "Você chegou lá. Seu esforço fez a diferença!" };
    if (contexto.primeiroRegistro) return { titulo: "Primeiro passo dado!", texto: "Toda jornada começa assim. Estou com você." };
    if (contexto.subiuDeNivel) return { titulo: "Novo nível!", texto: "Sua consistência está crescendo!" };
    if (sequencia >= 2) return { titulo: `${sequencia} dias seguidos!`, texto: "Continue assim! Você está evoluindo." };
    return variar(MENSAGENS_PROGRESSO, contexto.progressoId);
  }

  if (contexto.humor === "MAL" || contexto.humor === "PESSIMO") {
    return { titulo: "Tudo bem não estar bem.", texto: "Um momento difícil não apaga sua evolução. Cuide de você hoje." };
  }
  if (sequenciaAnterior >= 1) {
    // Os dias sem recaída continuam no total e nas estatísticas: isso é verdade no sistema.
    return { titulo: "Sua jornada continua.", texto: "Os dias que você já conquistou continuam contando. Você pode recomeçar." };
  }
  return variar(MENSAGENS_RECAIDA, contexto.progressoId);
}

function variar(lista: readonly MensagemMascote[], semente?: number): MensagemMascote {
  const indice = semente === undefined ? 0 : Math.abs(Math.trunc(semente)) % lista.length;
  return lista[indice];
}
