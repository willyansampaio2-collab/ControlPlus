import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/api";

// Carrega dados da API toda vez que a tela ganha foco (ex.: ao voltar do registro),
// e trata carregamento, erro e sessão expirada no mesmo lugar.
export function useCarregar<T>(buscar: () => Promise<T>) {
  const { sair } = useAuth();
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);

  const carregar = useCallback(() => {
    let ativo = true;
    setCarregando(true);
    buscar()
      .then((resultado) => {
        if (!ativo) return;
        setDados(resultado);
        setErro(null);
      })
      .catch((e: unknown) => {
        if (!ativo) return;
        if (e instanceof ApiError && e.status === 401) sair();
        setErro(e instanceof Error ? e.message : "Erro inesperado.");
      })
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFocusEffect(carregar);

  return { dados, erro, carregando };
}
