import type { Progresso } from "../types/api";
import { emojiDoHumor } from "./humor";

// XP, níveis e conquistas calculados no app a partir do histórico que a API guarda.
// As conquistas também ficam salvas no banco (GET /usuarios/{id}/conquistas); o
// catálogo e o XP de cada uma aqui são os mesmos do enum Conquista da API.
// O resultado é sempre o mesmo para o mesmo histórico (dá para testar).

export const PONTOS = {
  diaSemRecaida: 10,
  recaidaRegistrada: 2, // registrar com sinceridade também conta
};

type Regra = {
  id: string; // mesmo código da API
  titulo: string;
  descricao: string;
  tipo: "sequencia" | "total" | "registros" | "meta";
  alvo: number;
  xp: number;
};

const REGRAS: Regra[] = [
  { id: "PRIMEIRO_REGISTRO", titulo: "Primeiro passo", descricao: "Registrou o primeiro dia", tipo: "registros", alvo: 1, xp: 50 },
  { id: "SEQUENCIA_3", titulo: "Constância", descricao: "3 dias seguidos", tipo: "sequencia", alvo: 3, xp: 50 },
  { id: "SEQUENCIA_7", titulo: "Uma semana firme", descricao: "7 dias seguidos", tipo: "sequencia", alvo: 7, xp: 100 },
  { id: "TOTAL_10", titulo: "Dez vitórias", descricao: "10 dias sem recaída no total", tipo: "total", alvo: 10, xp: 100 },
  { id: "SEQUENCIA_14", titulo: "Duas semanas", descricao: "14 dias seguidos", tipo: "sequencia", alvo: 14, xp: 150 },
  { id: "SEQUENCIA_30", titulo: "Um mês inteiro", descricao: "30 dias seguidos", tipo: "sequencia", alvo: 30, xp: 300 },
  { id: "META_CONCLUIDA", titulo: "Meta concluída", descricao: "Chegou à meta de dias", tipo: "meta", alvo: 1, xp: 300 },
  { id: "SEQUENCIA_100", titulo: "Lenda do controle", descricao: "100 dias seguidos", tipo: "sequencia", alvo: 100, xp: 1000 },
];

// Níveis: XP mínimo, título e emoji de cada um.
export const NIVEIS = [
  { xp: 0, titulo: "Iniciante", emoji: "🌱" },
  { xp: 100, titulo: "Determinado", emoji: "💪" },
  { xp: 250, titulo: "Persistente", emoji: "🔥" },
  { xp: 500, titulo: "Focado", emoji: "🎯" },
  { xp: 900, titulo: "Guerreiro", emoji: "⚔️" },
  { xp: 1500, titulo: "Inabalável", emoji: "🛡️" },
  { xp: 2500, titulo: "Mestre do controle", emoji: "👑" },
  { xp: 4000, titulo: "Lenda", emoji: "🌟" },
];

export type Nivel = {
  numero: number; // começa em 1
  titulo: string;
  emoji: string;
  xpNoNivel: number; // XP ganho desde o início do nível
  xpParaProximo: number | null; // XP que o nível atual exige até o próximo (nulo no último)
  percentual: number; // 0 a 100 até o próximo nível
};

export function nivelDoXp(xp: number): Nivel {
  let indice = 0;
  NIVEIS.forEach((n, i) => {
    if (xp >= n.xp) indice = i;
  });
  const atual = NIVEIS[indice];
  const proximo = NIVEIS[indice + 1];
  const xpNoNivel = xp - atual.xp;
  const xpParaProximo = proximo ? proximo.xp - atual.xp : null;
  return {
    numero: indice + 1,
    titulo: atual.titulo,
    emoji: atual.emoji,
    xpNoNivel,
    xpParaProximo,
    percentual: xpParaProximo ? Math.min(100, (xpNoNivel / xpParaProximo) * 100) : 100,
  };
}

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
  emoji?: string | null; // humor do dia, nos eventos de registro
  acompanhamentoId?: number; // vício do registro (só em progresso/recaída)
};

export type Gamificacao = {
  pontos: number; // XP total
  nivel: Nivel;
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

// Com vários vícios, cada um tem a própria sequência; as conquistas usam a melhor
// sequência entre eles, a soma dos dias e o vício mais perto da meta (igual à API).
// nomes (opcional) acrescenta o nome do vício nos eventos do histórico.
export function calcularGamificacao(registros: Progresso[], metaDias: number, nomes?: Map<number, string>): Gamificacao {
  const ordenados = [...registros].sort((a, b) => a.data.localeCompare(b.data));
  const eventos: Evento[] = [];
  const desbloqueio = new Map<string, string>();
  const grupos = new Map<number, { sequencia: number; melhor: number; total: number; anterior: string | null }>();
  let total = 0;

  ordenados.forEach((r, indice) => {
    const chave = r.acompanhamentoId ?? 0;
    const g = grupos.get(chave) ?? { sequencia: 0, melhor: 0, total: 0, anterior: null };
    // A sequência conta dias sem recaída em datas consecutivas, dentro do mesmo vício.
    const consecutivo = g.anterior !== null && diasEntre(g.anterior, r.data) === 1;
    g.sequencia = r.metaCumprida ? (consecutivo ? g.sequencia + 1 : 1) : 0;
    g.melhor = Math.max(g.melhor, g.sequencia);
    if (r.metaCumprida) {
      g.total++;
      total++;
    }
    g.anterior = r.data;
    grupos.set(chave, g);
    const vicio = nomes && nomes.size > 1 && r.acompanhamentoId ? nomes.get(r.acompanhamentoId) : undefined;

    eventos.push({
      chave: `p${r.id}`,
      tipo: r.metaCumprida ? "progresso" : "recaida",
      titulo: (r.metaCumprida ? "Progresso registrado" : "Recaída registrada") + (vicio ? ` · ${vicio}` : ""),
      detalhe: r.observacoes,
      data: r.data,
      pontos: r.metaCumprida ? PONTOS.diaSemRecaida : PONTOS.recaidaRegistrada,
      emoji: emojiDoHumor(r.humor),
      acompanhamentoId: r.acompanhamentoId,
    });

    const melhorAgora = Math.max(...[...grupos.values()].map((x) => x.sequencia));
    const maiorTotal = Math.max(...[...grupos.values()].map((x) => x.total));
    for (const regra of REGRAS) {
      if (desbloqueio.has(regra.id)) continue;
      const valor = valorDaRegra(regra, melhorAgora, total, indice + 1, maiorTotal, metaDias);
      if (valor >= regra.alvo) {
        desbloqueio.set(regra.id, r.data);
        eventos.push({
          chave: `c-${regra.id}`,
          tipo: regra.tipo === "meta" ? "meta" : "conquista",
          titulo: regra.tipo === "meta" ? "Meta concluída!" : `Conquista: ${regra.titulo}`,
          detalhe: regra.tipo === "meta" ? `${metaDias} dias sem recaída` : regra.descricao,
          data: r.data,
          pontos: regra.xp,
        });
      }
    }
  });

  // Conquista bloqueada mostra o quanto falta (melhor marca já alcançada).
  const valores = [...grupos.values()];
  const recorde = Math.max(0, ...valores.map((x) => x.melhor));
  const maiorTotal = Math.max(0, ...valores.map((x) => x.total));
  const conquistas = REGRAS.map((regra) => {
    const melhor = valorDaRegra(regra, recorde, total, ordenados.length, maiorTotal, metaDias);
    const data = desbloqueio.get(regra.id) ?? null;
    return { ...regra, atual: Math.min(data ? regra.alvo : melhor, regra.alvo), desbloqueada: data !== null, data };
  });

  const pontos = eventos.reduce((soma, e) => soma + e.pontos, 0);
  return {
    pontos,
    nivel: nivelDoXp(pontos),
    conquistas,
    // Mais recente primeiro; no mesmo dia, o registro aparece depois do que ele desbloqueou.
    eventos: eventos.map((e, i) => ({ e, i })).sort((x, y) => y.e.data.localeCompare(x.e.data) || y.i - x.i).map((x) => x.e),
    sequenciaAtual: Math.max(0, ...valores.map((x) => x.sequencia)),
  };
}

function valorDaRegra(regra: Regra, sequencia: number, total: number, registros: number, maiorTotal: number, metaDias: number) {
  if (regra.tipo === "sequencia") return sequencia;
  if (regra.tipo === "total") return total;
  if (regra.tipo === "meta") return maiorTotal >= metaDias ? 1 : 0;
  return registros;
}

export { diasEntre };

// Início do contador "sem recaída" (AAAA-MM-DD, contado a partir da 0h local):
// - sem nenhum registro: null, o contador fica parado (ainda não há o que contar);
// - com recaída: o dia seguinte à última recaída;
// - só dias sem recaída: o dia do primeiro registro. Quem cria a conta e registra
//   "sem recaída" hoje já vê as horas de hoje, porque não recaiu o dia inteiro.
// Não usa a data de criação da conta: ela não diz nada sobre o vício.
export function inicioSemRecaida(registros: Progresso[]): string | null {
  if (registros.length === 0) return null;
  const datas = (lista: Progresso[]) => lista.map((r) => r.data).sort();
  const ultimaRecaida = datas(registros.filter((r) => !r.metaCumprida)).pop();
  if (!ultimaRecaida) return datas(registros)[0];
  const [a, m, d] = ultimaRecaida.split("-").map(Number);
  const seguinte = new Date(Date.UTC(a, m - 1, d + 1));
  return seguinte.toISOString().slice(0, 10);
}

// Quantas vezes cada gatilho apareceu nas recaídas, do mais comum para o menos.
export function contarGatilhos(registros: Progresso[]): { codigo: string; vezes: number }[] {
  const contagem = new Map<string, number>();
  for (const r of registros) {
    if (!r.metaCumprida && r.gatilho) contagem.set(r.gatilho, (contagem.get(r.gatilho) ?? 0) + 1);
  }
  return [...contagem.entries()].map(([codigo, vezes]) => ({ codigo, vezes })).sort((a, b) => b.vezes - a.vezes);
}
