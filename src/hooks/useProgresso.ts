import { useMemo } from "react";
import { useSessao } from "../context/AuthContext";
import { progressos } from "../services/controlplus";
import { calcularGamificacao } from "../utils/gamificacao";
import { hojeIso } from "../utils/datas";
import { useCarregar } from "./useCarregar";

// Dados de progresso usados por quase todas as telas: resumo da API, lista de
// registros e os pontos/conquistas calculados a partir deles.
export function useProgresso() {
  const { token, usuario } = useSessao();
  const { dados, erro, carregando } = useCarregar(() =>
    Promise.all([progressos.resumo(token, usuario.id), progressos.listar(token, usuario.id)]),
  );
  const [resumo, registros] = dados ?? [null, null];
  const gamificacao = useMemo(
    () => (registros ? calcularGamificacao(registros, usuario.metaDias) : null),
    [registros, usuario.metaDias],
  );
  const registroDeHoje = registros?.find((r) => r.data === hojeIso()) ?? null;

  return { usuario, resumo, registros, gamificacao, registroDeHoje, erro, carregando: carregando && !dados };
}
