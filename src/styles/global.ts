import { StyleSheet } from "react-native";
import { Colors } from "./colors";
import { Fontes } from "./fontes";

// Estilos de texto e mensagens repetidos nas telas.
// Botões, campos, cartões e cabeçalhos são componentes em src/components.
export const Global = StyleSheet.create({
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 22 },
  subtitulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 14 },
  texto: { color: Colors.text, fontFamily: Fontes.normal, fontSize: 15 },
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, marginBottom: 6 },
  secao: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 17, marginTop: 10, marginBottom: 12 },
  erro: { color: Colors.error, fontFamily: Fontes.media, textAlign: "center", marginTop: 14 },
  vazio: { color: Colors.textSecondary, fontFamily: Fontes.normal, textAlign: "center", marginTop: 12 },
  link: { color: Colors.accent, fontFamily: Fontes.media, textAlign: "center", marginTop: 18 },
  // Mantido para campos simples (ex.: observações, descrição de vício).
  input: {
    backgroundColor: Colors.card,
    color: Colors.text,
    fontFamily: Fontes.normal,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: 15,
    marginBottom: 12,
    fontSize: 15,
  },
});
