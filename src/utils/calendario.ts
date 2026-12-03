// Monta a grade de um mês para o calendário de progresso.
// Cada semana tem 7 posições (domingo a sábado); posições fora do mês são null.

export const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export type Dia = { dia: number; iso: string }; // iso = AAAA-MM-DD

// mes vai de 0 (janeiro) a 11 (dezembro), como no Date do JavaScript.
export function montarMes(ano: number, mes: number): (Dia | null)[][] {
  const primeiroDiaSemana = new Date(ano, mes, 1).getDay();
  const totalDias = new Date(ano, mes + 1, 0).getDate();
  const celulas: (Dia | null)[] = Array(primeiroDiaSemana).fill(null);

  for (let dia = 1; dia <= totalDias; dia++) {
    const iso = `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    celulas.push({ dia, iso });
  }
  while (celulas.length % 7 !== 0) celulas.push(null);

  const semanas: (Dia | null)[][] = [];
  for (let i = 0; i < celulas.length; i += 7) semanas.push(celulas.slice(i, i + 7));
  return semanas;
}

// Avança ou volta meses, virando o ano quando precisa.
export function somarMeses(ano: number, mes: number, delta: number): { ano: number; mes: number } {
  const total = ano * 12 + mes + delta;
  return { ano: Math.floor(total / 12), mes: ((total % 12) + 12) % 12 };
}
