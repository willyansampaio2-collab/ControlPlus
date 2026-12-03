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
