import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Global } from "../styles/global";
import type { VicioOpcao } from "../types/api";

type NomeIcone = ComponentProps<typeof Ionicons>["name"];

// Ícone de cada código do catálogo da API (GET /vicios).
const ICONES: Record<string, NomeIcone> = {
  CIGARRO: "flame",
  ALCOOL: "wine",
  APOSTAS: "dice",
  REDES_SOCIAIS: "phone-portrait",
  JOGOS: "game-controller",
  ACUCAR: "ice-cream",
  OUTRO: "ellipsis-horizontal",
};

type Props = {
  opcoes: VicioOpcao[];
  valor: string | null;
  descricao: string;
  onChange: (codigo: string) => void;
  onDescricao: (texto: string) => void;
};

// Seletor de vício em "chips". Com "Outro", aparece o campo de descrição.
export default function VicioSelector({ opcoes, valor, descricao, onChange, onDescricao }: Props) {
  return (
    <View>
      <Text style={styles.rotulo}>Qual vício você quer controlar?</Text>
      <View style={styles.grade}>
        {opcoes.map((opcao) => {
          const ativo = opcao.codigo === valor;
          return (
            <TouchableOpacity
              key={opcao.codigo}
              style={[styles.chip, ativo && styles.chipAtivo]}
              onPress={() => onChange(opcao.codigo)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
            >
              <Ionicons name={ICONES[opcao.codigo] ?? "ellipse"} size={18} color={ativo ? Colors.text : Colors.primaryLight} />
              <Text style={[styles.textoChip, ativo && styles.textoAtivo]}>{opcao.nome}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {valor === "OUTRO" && (
        <TextInput
          style={Global.input}
          placeholder="Qual? (ex.: café, compras)"
          placeholderTextColor={Colors.textSecondary}
          value={descricao}
          onChangeText={onDescricao}
          maxLength={60}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  rotulo: { color: Colors.textSecondary, marginBottom: 10, marginTop: 4 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  chipAtivo: { backgroundColor: Colors.primary, borderColor: Colors.primaryLight },
  textoChip: { color: Colors.textSecondary, fontSize: 14 },
  textoAtivo: { color: Colors.text, fontWeight: "600" },
});
