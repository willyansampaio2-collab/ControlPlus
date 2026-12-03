import Constants from "expo-constants";
import { Platform } from "react-native";

// Endereço da API Java.
// 1. Se existir a variável EXPO_PUBLIC_API_URL (arquivo .env), ela vale.
// 2. No celular com Expo Go, "localhost" seria o próprio celular. Por isso usamos
//    o IP do computador que está rodando o Expo (hostUri), na porta 8080.
// 3. No navegador (Expo Web), localhost funciona.
export function descobrirUrlDaApi(): string {
  const configurada = process.env.EXPO_PUBLIC_API_URL;
  if (configurada) return configurada.replace(/\/$/, "");

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host && Platform.OS !== "web") return `http://${host}:8080`;

  return "http://localhost:8080";
}

export const API_URL = descobrirUrlDaApi();
