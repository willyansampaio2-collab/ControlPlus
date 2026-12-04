import { escolherMensagem, MENSAGENS_PROGRESSO, MENSAGENS_RECAIDA } from "../mascote/mensagens";
import { REACAO_INICIAL, reduzirReacao, type EventoMascote } from "../mascote/reacao";
import { estadoDoEvento } from "../mascote/tipos";

const progresso = (progressoId?: number): EventoMascote => ({ tipo: "progress", contexto: { progressoId } });
const recaida = (progressoId?: number): EventoMascote => ({ tipo: "relapse", contexto: { progressoId } });

describe("reação do mascote (máquina de estados)", () => {
  it("começa neutro e sem reação", () => {
    expect(REACAO_INICIAL.estado).toBe("neutral");
    expect(REACAO_INICIAL.evento).toBeNull();
  });

  it("progresso confirmado deixa feliz; recaída confirmada deixa triste", () => {
    expect(reduzirReacao(REACAO_INICIAL, { tipo: "registroConfirmado", evento: progresso(1) }).estado).toBe("happy");
    expect(reduzirReacao(REACAO_INICIAL, { tipo: "registroConfirmado", evento: recaida(2) }).estado).toBe("sad");
  });

  it("fechar sempre volta ao neutro (a tristeza não fica)", () => {
    const triste = reduzirReacao(REACAO_INICIAL, { tipo: "registroConfirmado", evento: recaida(3) });
    const depois = reduzirReacao(triste, { tipo: "fechar" });
    expect(depois.estado).toBe("neutral");
    expect(depois.evento).toBeNull();
  });

  it("o mesmo registro não gera a animação duas vezes", () => {
    let s = reduzirReacao(REACAO_INICIAL, { tipo: "registroConfirmado", evento: progresso(7) });
    s = reduzirReacao(s, { tipo: "fechar" });
    const repetido = reduzirReacao(s, { tipo: "registroConfirmado", evento: progresso(7) });
    expect(repetido).toBe(s); // mesmo objeto: nada mudou
    expect(repetido.estado).toBe("neutral");
  });

  it("não troca a reação aberta por outra", () => {
    const aberto = reduzirReacao(REACAO_INICIAL, { tipo: "registroConfirmado", evento: progresso(8) });
    expect(reduzirReacao(aberto, { tipo: "registroConfirmado", evento: recaida(9) })).toBe(aberto);
  });

  it("estado visual de cada tipo de evento", () => {
    expect(estadoDoEvento("progress")).toBe("happy");
    expect(estadoDoEvento("relapse")).toBe("sad");
  });
});

describe("mensagens do mascote", () => {
  it("usa o contexto do registro quando existe", () => {
    expect(escolherMensagem("progress", { concluiuMeta: true, sequencia: 30 }).titulo).toBe("Meta concluída!");
    expect(escolherMensagem("progress", { primeiroRegistro: true }).titulo).toBe("Primeiro passo dado!");
    expect(escolherMensagem("progress", { subiuDeNivel: true }).titulo).toBe("Novo nível!");
    expect(escolherMensagem("progress", { sequencia: 5 }).titulo).toBe("5 dias seguidos!");
    expect(escolherMensagem("relapse", { humor: "PESSIMO" }).titulo).toBe("Tudo bem não estar bem.");
    expect(escolherMensagem("relapse", { sequenciaAnterior: 4 }).titulo).toBe("Sua jornada continua.");
  });

  it("sem contexto específico, varia pelo id do registro e é estável", () => {
    expect(escolherMensagem("progress", { progressoId: 1 })).toEqual(MENSAGENS_PROGRESSO[1]);
    expect(escolherMensagem("progress", { progressoId: 1 })).toEqual(escolherMensagem("progress", { progressoId: 1 }));
    expect(escolherMensagem("relapse", { progressoId: 6 })).toEqual(MENSAGENS_RECAIDA[2]);
    expect(escolherMensagem("relapse")).toEqual(MENSAGENS_RECAIDA[0]);
  });

  it("não inventa sequência que o sistema não informou", () => {
    expect(escolherMensagem("progress", {}).titulo).not.toMatch(/dias seguidos/);
    expect(escolherMensagem("progress", { sequencia: 1 }).titulo).not.toMatch(/dias seguidos/);
  });

  it("nenhuma mensagem de recaída culpa, envergonha ou pune", () => {
    const proibidas = /culpa|vergonha|fracass|falhou|falha|decepcion|fraco|errou|puni|desist(iu|e de vez)/i;
    const contextos = [{}, { humor: "MAL" as const }, { sequenciaAnterior: 10 }, ...[0, 1, 2, 3].map((progressoId) => ({ progressoId }))];
    const textos = [...MENSAGENS_RECAIDA, ...contextos.map((c) => escolherMensagem("relapse", c))].map((m) => `${m.titulo} ${m.texto}`);
    textos.forEach((t) => expect(t).not.toMatch(proibidas));
  });
});
