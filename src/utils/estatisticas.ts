import type { Progresso } from "../types/api";
import { hojeIso } from "./datas";
import { diasEntre } from "./gamificacao";

// Números da tela de Estatísticas e do gráfico da Home, calculados a partir dos registros.

const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function somarDias(iso: string, delta: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  return hojeIso(new Date(a, m - 1, d + delta));
}

export type ResumoPeriodo = {
  dias: number;
  diasLivres: number; // dias sem recaída dentro do período
  percentual: number; // diasLivres / dias do período já vividos desde o início
  variacao: number | null; // pontos percentuais em relação ao período anterior (null sem dados)
};

// Percentual de dias sem recaída em [fim - dias + 1, fim], contando só a partir do início do usuário.
function percentualEntre(registros: Progresso[], inicio: string, de: string, ate: string) {
  const comeco = de < inicio ? inicio : de;
  const diasValidos = comeco > ate ? 0 : diasEntre(comeco, ate) + 1;
  const livres = registros.filter((r) => r.metaCumprida && r.data >= comeco && r.data <= ate).length;
  return { diasValidos, livres, percentual: diasValidos ? Math.round((livres / diasValidos) * 100) : 0 };
}

export function resumirPeriodo(registros: Progresso[], dias: number, dataInicio: string, hoje = hojeIso()): ResumoPeriodo {
  const atual = percentualEntre(registros, dataInicio, somarDias(hoje, -(dias - 1)), hoje);
  const anterior = percentualEntre(registros, dataInicio, somarDias(hoje, -(2 * dias - 1)), somarDias(hoje, -dias));
  return {
    dias,
    diasLivres: atual.livres,
    percentual: atual.percentual,
    variacao: anterior.diasValidos ? atual.percentual - anterior.percentual : null,
  };
}

// Últimos 7 dias: total acumulado de dias sem recaída até cada dia (linha que sobe com o progresso).
export function serieSemana(registros: Progresso[], hoje = hojeIso()): { rotulos: string[]; valores: number[] } {
  const rotulos: string[] = [];
  const valores: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const dia = somarDias(hoje, -i);
    const [a, m, d] = dia.split("-").map(Number);
    rotulos.push(SEMANA_CURTA[new Date(a, m - 1, d).getDay()]);
    valores.push(registros.filter((r) => r.metaCumprida && r.data <= dia).length);
  }
  return { rotulos, valores };
}

// "Hoje", "Ontem" ou a data, para a linha do tempo.
export function quando(iso: string, hoje = hojeIso()): string {
  const diferenca = diasEntre(iso, hoje);
  if (diferenca === 0) return "Hoje";
  if (diferenca === 1) return "Ontem";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
