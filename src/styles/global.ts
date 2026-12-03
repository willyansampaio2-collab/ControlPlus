import { StyleSheet } from "react-native";
import { Colors } from "./colors";

// Estilos repetidos em várias telas (formulários, títulos, mensagens).
export const Global = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
  },
  centro: {
    justifyContent: "center",
  },
  titulo: {
    color: Colors.primary,
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitulo: {
    color: Colors.textSecondary,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 28,
  },
  input: {
    backgroundColor: Colors.card,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    fontSize: 16,
  },
  botao: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 16,
    marginTop: 8,
    alignItems: "center",
  },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: 16,
    borderRadius: 16,
    marginTop: 12,
    alignItems: "center",
  },
  textoBotao: {
    color: Colors.text,
    fontWeight: "bold",
    fontSize: 16,
  },
  erro: {
    color: Colors.error,
    textAlign: "center",
    marginTop: 14,
  },
  link: {
    color: Colors.primaryLight,
    textAlign: "center",
    marginTop: 20,
    fontWeight: "600",
  },
});
