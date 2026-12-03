import { useMemo } from "react";
import { useSessao } from "../context/AuthContext";
import { useVicioAtivo } from "../context/VicioAtivoContext";
import { acompanhamentos, progressos } from "../services/controlplus";
import { calcularGamificacao } from "../utils/gamificacao";
import { hojeIso } from "../utils/datas";
import { useCarregar } from "./useCarregar";

// Dados de progresso usados por quase todas as telas. Com vários vícios:
// - vicios: todos os acompanhados, cada um com o próprio resumo;
// - ativo: o vício escolhido no topo da tela inicial (ou o principal);
// - resumo e registros: os do vício ativo;
// - todosRegistros e gamificacao (XP, nível, histórico): de todos os vícios juntos.
export function useProgresso() {
  const { token, usuario } = useSessao();
  const { ativoId } = useVicioAtivo();
  const { dados, erro, carregando } = useCarregar(() =>
    Promise.all([acompanhamentos.listar(token, usuario.id), progressos.listar(token, usuario.id)]),
  );
  const [vicios, todosRegistros] = dados ?? [null, null];
  const ativo = vicios ? (vicios.find((v) => v.id === ativoId) ?? vicios.find((v) => v.principal) ?? vicios[0] ?? null) : null;
  const registros = useMemo(
    () => (todosRegistros && ativo ? todosRegistros.filter((r) => r.acompanhamentoId === ativo.id) : null),
    [todosRegistros, ativo],
  );
  const gamificacao = useMemo(
    () =>
      todosRegistros
        ? calcularGamificacao(todosRegistros, usuario.metaDias, new Map((vicios ?? []).map((v) => [v.id, v.nome])))
        : null,
    [todosRegistros, vicios, usuario.metaDias],
  );
  const registroDeHoje = registros?.find((r) => r.data === hojeIso()) ?? null;

  return {
    usuario,
    vicios,
    ativo,
    resumo: ativo?.resumo ?? null,
    registros,
    todosRegistros,
    gamificacao,
    registroDeHoje,
    erro,
    carregando: carregando && !dados,
  };
}
