import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Guarda a sessão para o usuário não precisar entrar toda vez que abre o app.
// - Celular: expo-secure-store (Keychain no iOS, Keystore no Android).
// - Navegador/PWA: localStorage, a opção disponível no navegador.
const CHAVE = "controlplus.sessao";

export async function lerSessaoGuardada(): Promise<string | null> {
  try {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(CHAVE) ?? null;
    return await SecureStore.getItemAsync(CHAVE);
  } catch {
    return null; // armazenamento indisponível (ex.: modo privado): segue sem sessão
  }
}

export async function guardarSessao(valor: string | null): Promise<void> {
  try {
    if (Platform.OS === "web") {
      if (valor === null) globalThis.localStorage?.removeItem(CHAVE);
      else globalThis.localStorage?.setItem(CHAVE, valor);
      return;
    }
    if (valor === null) await SecureStore.deleteItemAsync(CHAVE);
    else await SecureStore.setItemAsync(CHAVE, valor);
  } catch {
    // Falhar ao guardar não impede o uso do app; só exige novo login depois.
  }
}

// Preferências simples do aparelho (ex.: lembrete ligado). Não são segredo,
// mas usam o mesmo armazenamento para manter um único caminho.
export async function lerPreferencia(chave: string): Promise<string | null> {
  try {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(`controlplus.${chave}`) ?? null;
    return await SecureStore.getItemAsync(`controlplus.${chave}`);
  } catch {
    return null;
  }
}

export async function guardarPreferencia(chave: string, valor: string): Promise<void> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(`controlplus.${chave}`, valor);
    else await SecureStore.setItemAsync(`controlplus.${chave}`, valor);
  } catch {
    // Sem armazenamento a preferência vale só até fechar o app.
  }
}
