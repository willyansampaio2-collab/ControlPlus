import type { Progresso } from "../types/api";

// Pontos e conquistas calculados no app a partir do histórico que a API já guarda.
// Não há tabela de pontos no banco: as regras ficam aqui, num lugar só, e o
// resultado é sempre o mesmo para o mesmo histórico (dá para testar).

export const PONTOS = {
  diaSemRecaida: 10,
  recaidaRegistrada: 2, // registrar com sinceridade também conta
  conquista: 50,
  metaConcluida: 100,
};

type Regra = {
  id: string;
  titulo: string;
  descricao: string;
  tipo: "sequencia" | "total" | "registros";
  alvo: number;
};

const REGRAS: Regra[] = [
  { id: "primeiro-registro", titulo: "Primeiro passo", descricao: "Registrou o primeiro dia", tipo: "registros", alvo: 1 },
  { id: "sequencia-3", titulo: "Constância", descricao: "3 dias seguidos", tipo: "sequencia", alvo: 3 },
  { id: "sequencia-7", titulo: "Uma semana firme", descricao: "7 dias seguidos", tipo: "sequencia", alvo: 7 },
  { id: "total-10", titulo: "Dez vitórias", descricao: "10 dias sem recaída no total", tipo: "total", alvo: 10 },
  { id: "sequencia-14", titulo: "Duas semanas", descricao: "14 dias seguidos", tipo: "sequencia", alvo: 14 },
  { id: "sequencia-30", titulo: "Um mês inteiro", descricao: "30 dias seguidos", tipo: "sequencia", alvo: 30 },
];

export type Conquista = Regra & {
  atual: number; // quanto já foi feito (limitado ao alvo)
  desbloqueada: boolean;
  data: string | null; // dia em que foi desbloqueada
};

export type Evento = {
  chave: string;
  tipo: "progresso" | "recaida" | "conquista" | "meta";
  titulo: string;
  detalhe: string | null;
  data: string; // AAAA-MM-DD
  pontos: number;
};

export type Gamificacao = {
  pontos: number;
  conquistas: Conquista[];
  eventos: Evento[]; // do mais recente para o mais antigo
  sequenciaAtual: number;
};

// Dias entre duas datas AAAA-MM-DD (UTC evita erro com horário de verão).
function diasEntre(de: string, ate: string): number {
  const [a1, m1, d1] = de.split("-").map(Number);
  const [a2, m2, d2] = ate.split("-").map(Number);
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000);
}

export function calcularGamificacao(registros: Progresso[], metaDias: number): Gamificacao {
  const ordenados = [...registros].sort((a, b) => a.data.localeCompare(b.data));
  const eventos: Evento[] = [];
  const desbloqueio = new Map<string, string>();
  let sequencia = 0;
  let total = 0;
  let anterior: string | null = null;
  let metaConcluida = false;

  ordenados.forEach((r, indice) => {
    // A sequência conta dias sem recaída em datas consecutivas.
    const consecutivo = anterior !== null && diasEntre(anterior, r.data) === 1;
    sequencia = r.metaCumprida ? (consecutivo ? sequencia + 1 : 1) : 0;
    if (r.metaCumprida) total++;
    anterior = r.data;

    eventos.push({
      chave: `p${r.id}`,
      tipo: r.metaCumprida ? "progresso" : "recaida",
      titulo: r.metaCumprida ? "Progresso registrado" : "Recaída registrada",
      detalhe: r.observacoes,
      data: r.data,
      pontos: r.metaCumprida ? PONTOS.diaSemRecaida : PONTOS.recaidaRegistrada,
    });

    for (const regra of REGRAS) {
      if (desbloqueio.has(regra.id)) continue;
      const valor = regra.tipo === "sequencia" ? sequencia : regra.tipo === "total" ? total : indice + 1;
      if (valor >= regra.alvo) {
        desbloqueio.set(regra.id, r.data);
        eventos.push({
          chave: `c-${regra.id}`,
          tipo: "conquista",
          titulo: "Conquista desbloqueada",
          detalhe: regra.descricao,
          data: r.data,
          pontos: PONTOS.conquista,
        });
      }
    }

    if (!metaConcluida && total >= metaDias) {
      metaConcluida = true;
      eventos.push({
        chave: "meta",
        tipo: "meta",
        titulo: "Meta concluída!",
        detalhe: `${metaDias} dias sem recaída`,
        data: r.data,
        pontos: PONTOS.metaConcluida,
      });
    }
  });

  // Conquista bloqueada mostra o quanto falta (melhor marca já alcançada).
  const conquistas = REGRAS.map((regra) => {
    const melhor = regra.tipo === "sequencia" ? melhorSequencia(ordenados) : regra.tipo === "total" ? total : ordenados.length;
    const data = desbloqueio.get(regra.id) ?? null;
    return { ...regra, atual: Math.min(data ? regra.alvo : melhor, regra.alvo), desbloqueada: data !== null, data };
  });

  return {
    pontos: eventos.reduce((soma, e) => soma + e.pontos, 0),
    conquistas,
    // Mais recente primeiro; no mesmo dia, o registro aparece depois do que ele desbloqueou.
    eventos: eventos.map((e, i) => ({ e, i })).sort((x, y) => y.e.data.localeCompare(x.e.data) || y.i - x.i).map((x) => x.e),
    sequenciaAtual: sequencia,
  };
}

function melhorSequencia(ordenados: Progresso[]): number {
  let melhor = 0;
  let atual = 0;
  let anterior: string | null = null;
  for (const r of ordenados) {
    const consecutivo = anterior !== null && diasEntre(anterior, r.data) === 1;
    atual = r.metaCumprida ? (consecutivo ? atual + 1 : 1) : 0;
    melhor = Math.max(melhor, atual);
    anterior = r.data;
  }
  return melhor;
}

export { diasEntre };
