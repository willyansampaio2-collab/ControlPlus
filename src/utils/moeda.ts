// 1234.5 -> "R$ 1.234,50" sem depender do Intl (nem todo motor JS do celular tem).
export function formatarMoeda(valor: number): string {
  const [inteiro, centavos] = Math.abs(valor).toFixed(2).split(".");
  const milhares = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${valor < 0 ? "-" : ""}R$ ${milhares},${centavos}`;
}

// "12,50" ou "12.5" -> 12.5; vazio -> null; texto inválido -> NaN.
export function lerMoeda(texto: string): number | null {
  const limpo = texto.trim().replace(/^R\$\s*/, "");
  if (limpo === "") return null;
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  return /^\d+(\.\d{1,2})?$/.test(normalizado) ? Number(normalizado) : NaN;
}
