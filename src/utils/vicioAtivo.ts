import type { Acompanhamento } from "../types/api";
import type { Evento } from "./gamificacao";

// Regras do "vício ativo" (o escolhido nas pílulas da tela inicial), separadas
// das telas para poderem ser testadas sem React.

// Chave da preferência no aparelho. Uma por usuário: quem entra com outra conta
// no mesmo aparelho não herda a escolha da conta anterior.
export function chaveVicioAtivo(usuarioId: number): string {
  return `vicioAtivo.${usuarioId}`;
}

// Converte o texto guardado em id (vazio, inválido ou ausente = o principal).
export function lerIdGuardado(texto: string | null): number | null {
  const id = Number(texto);
  return texto && Number.isInteger(id) && id > 0 ? id : null;
}

// Vício que as telas mostram: o escolhido; se ele não existe mais (foi removido),
// o principal; e, por segurança, o primeiro da lista.
export function escolherAtivo(vicios: Acompanhamento[] | null, ativoId: number | null): Acompanhamento | null {
  if (!vicios) return null;
  return vicios.find((v) => v.id === ativoId) ?? vicios.find((v) => v.principal) ?? vicios[0] ?? null;
}

// Linha do tempo do Histórico com vários vícios: os registros (progresso e recaída)
// são só do vício ativo; conquistas e metas continuam aparecendo porque são da conta.
export function eventosDoVicio(eventos: Evento[], acompanhamentoId: number | null): Evento[] {
  if (acompanhamentoId === null) return eventos;
  return eventos.filter((e) => e.acompanhamentoId === undefined || e.acompanhamentoId === acompanhamentoId);
}
