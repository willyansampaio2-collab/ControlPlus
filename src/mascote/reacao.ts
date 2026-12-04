import { estadoDoEvento, type ContextoRegistro, type EstadoMascote, type TipoEventoMascote } from "./tipos";

// Máquina de estados do mascote (função pura, testada em mascote.test.ts).
//
//   neutral --registroConfirmado--> happy | sad --fechar--> neutral
//
// - Só entra em happy/sad com um registro que a API JÁ confirmou (quem despacha
//   "registroConfirmado" é o código que recebeu a resposta de sucesso).
// - O mesmo registro (mesmo progressoId) não dispara a reação duas vezes, mesmo
//   que o componente renderize de novo ou a ação seja repetida.
// - O estado triste é temporário: fechar sempre volta ao neutro.

export type EventoMascote = { tipo: TipoEventoMascote; contexto: ContextoRegistro };

export type ReacaoMascote = {
  estado: EstadoMascote;
  evento: EventoMascote | null; // reação em exibição (null = nenhuma)
  idsExibidos: readonly number[]; // registros que já geraram reação nesta tela
};

export type AcaoMascote = { tipo: "registroConfirmado"; evento: EventoMascote } | { tipo: "fechar" };

export const REACAO_INICIAL: ReacaoMascote = { estado: "neutral", evento: null, idsExibidos: [] };

export function reduzirReacao(atual: ReacaoMascote, acao: AcaoMascote): ReacaoMascote {
  switch (acao.tipo) {
    case "registroConfirmado": {
      const id = acao.evento.contexto.progressoId;
      if (id !== undefined && atual.idsExibidos.includes(id)) return atual;
      if (atual.evento) return atual; // já há uma reação aberta
      return {
        estado: estadoDoEvento(acao.evento.tipo),
        evento: acao.evento,
        idsExibidos: id === undefined ? atual.idsExibidos : [...atual.idsExibidos, id],
      };
    }
    case "fechar":
      return { ...atual, estado: "neutral", evento: null };
    default:
      return atual;
  }
}
