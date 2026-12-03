import { StyleSheet } from "react-native";
import { Colors } from "./colors";

// Estilos repetidos em várias telas (formulários, rótulos, mensagens).
// Botões, cartões e cabeçalhos são componentes em src/components.
export const Global = StyleSheet.create({
  input: {
    backgroundColor: Colors.card,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    fontSize: 16,
  },
  rotulo: {
    color: Colors.textSecondary,
    marginBottom: 6,
  },
  secao: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
    marginTop: 8,
    marginBottom: 10,
  },
  erro: {
    color: Colors.error,
    textAlign: "center",
    marginTop: 14,
  },
  vazio: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 12,
  },
  link: {
    color: Colors.primaryLight,
    textAlign: "center",
    marginTop: 20,
    fontWeight: "600",
  },
});
