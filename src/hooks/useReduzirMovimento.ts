import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

// true quando o usuário pediu "reduzir movimento" (Android: remover animações;
// iOS: Reduzir Movimento; navegador: prefers-reduced-motion). Com ele ligado, as
// animações em loop, partículas e confete dão lugar a transições simples.
export function useReduzirMovimento(): boolean {
  const [reduzir, setReduzir] = useState(false);

  useEffect(() => {
    let ativo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => ativo && setReduzir(valor))
      .catch(() => undefined);
    const inscricao = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduzir);
    return () => {
      ativo = false;
      inscricao?.remove?.();
    };
  }, []);

  return reduzir;
}
