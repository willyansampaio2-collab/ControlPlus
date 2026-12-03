import { agendarDiario, cancelarAgendados } from "./agendador";
import { guardarPreferencia, lerPreferencia } from "./armazenamento";

// Lembrete diário para registrar o dia (20h, horário do aparelho).
// O agendamento muda por plataforma: agendador.native.ts (celular) e agendador.ts (navegador).

const CHAVE = "lembrete";
export const HORA_LEMBRETE = 20;

export async function lembreteAtivo(): Promise<boolean> {
  return (await lerPreferencia(CHAVE)) === "ligado";
}

// Devolve true se ficou ligado (o usuário pode negar a permissão).
export async function ligarLembrete(): Promise<boolean> {
  const ok = await agendarDiario(HORA_LEMBRETE, "ControlPlus", "Como foi o seu dia? Registre seu progresso.");
  if (ok) await guardarPreferencia(CHAVE, "ligado");
  return ok;
}

export async function desligarLembrete(): Promise<void> {
  await cancelarAgendados();
  await guardarPreferencia(CHAVE, "desligado");
}
