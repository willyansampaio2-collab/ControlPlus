// A API trabalha com datas no formato AAAA-MM-DD (LocalDate do Java).

// Data de hoje no fuso do aparelho, no formato da API.
export function hojeIso(agora: Date = new Date()): string {
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// "2026-12-03" -> "03/12/2026", sem passar por Date (evita erro de fuso).
export function formatarData(iso: string): string {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}
