import { formatarMoeda, lerMoeda } from "./moeda";

// Gasto com período: "R$ 120 por semana" (um vape que dura 7 dias), "R$ 10 por dia",
// "R$ 300 por mês" ou "R$ 25 a cada 3 dias" (um maço que dura 3 dias).
// A API guarda gastoValor e gastoPeriodoDias; a economia é valor x dias livres / período.

export type PeriodoPronto = { dias: number; rotulo: string; unidade: [string, string] };

// Atalhos mostrados nas pílulas; qualquer outro número de dias entra em "Outro".
export const PERIODOS: PeriodoPronto[] = [
  { dias: 1, rotulo: "Por dia", unidade: ["dia", "dias"] },
  { dias: 7, rotulo: "Por semana", unidade: ["semana", "semanas"] },
  { dias: 30, rotulo: "Por mês", unidade: ["mês", "meses"] },
];

export const PERIODO_MAXIMO = 365;

// Como o formulário guarda o gasto: textos digitados + período em dias.
export type GastoForm = { valor: string; periodoDias: string };

export function gastoInicial(valor: number | null | undefined, periodoDias: number | null | undefined): GastoForm {
  return {
    valor: valor != null ? formatarMoeda(valor).replace("R$ ", "") : "",
    periodoDias: String(periodoDias ?? 1),
  };
}

// Valida o formulário. Valor vazio = gasto não informado (o campo é opcional).
export function lerGasto(form: GastoForm): { gastoValor: number | null; gastoPeriodoDias: number } | { erro: string } {
  const valor = lerMoeda(form.valor);
  if (Number.isNaN(valor)) return { erro: "Gasto inválido. Use, por exemplo, 12,50." };
  const dias = Number(form.periodoDias.trim());
  if (!Number.isInteger(dias) || dias < 1 || dias > PERIODO_MAXIMO) {
    return { erro: `O gasto deve ser a cada 1 a ${PERIODO_MAXIMO} dias.` };
  }
  return { gastoValor: valor, gastoPeriodoDias: dias };
}

// "por semana", "por dia", "a cada 3 dias".
export function descreverPeriodo(dias: number): string {
  const pronto = PERIODOS.find((p) => p.dias === dias);
  return pronto ? pronto.rotulo.toLowerCase() : `a cada ${dias} dias`;
}

// "R$ 120,00 por semana".
export function descreverGasto(valor: number, dias: number): string {
  return `${formatarMoeda(valor)} ${descreverPeriodo(dias)}`;
}

// Quanto o gasto representa em uma semana, um mês e um ano (para dar noção do total).
export function projecao(valor: number, dias: number): { semana: number; mes: number; ano: number } {
  const porDia = valor / dias;
  return { semana: porDia * 7, mes: porDia * 30, ano: porDia * 365 };
}

// A economia contada na unidade do gasto: "2 semanas", "1,5 mês", "4 compras".
// Ajuda quem pensa no gasto por semana a ver o resultado do mesmo jeito.
export function economiaNaUnidade(economia: number, valor: number, dias: number): string | null {
  if (valor <= 0) return null;
  const quantidade = Math.floor((economia / valor) * 10) / 10; // 1 casa, sem arredondar para cima
  const texto = Number.isInteger(quantidade) ? String(quantidade) : quantidade.toFixed(1).replace(".", ",");
  const pronto = PERIODOS.find((p) => p.dias === dias);
  if (pronto) return `${texto} ${quantidade >= 2 ? pronto.unidade[1] : pronto.unidade[0]}`;
  return `${texto} ${quantidade >= 2 ? "compras" : "compra"}`;
}
