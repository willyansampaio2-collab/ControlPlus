import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import type { VicioOpcao } from "../types/api";
import Campo from "./Campo";
import Icone, { NomeIcone } from "./Icone";

// Ícone de cada código do catálogo da API (GET /vicios).
export const ICONES: Record<string, NomeIcone> = {
  CIGARRO: "smoking",
  ALCOOL: "glass-wine",
  APOSTAS: "dice-5-outline",
  REDES_SOCIAIS: "cellphone",
  JOGOS: "controller-classic-outline",
  ACUCAR: "candy-outline",
  OUTRO: "dots-horizontal",
};

type Props = {
  opcoes: VicioOpcao[];
  valor: string | null;
  descricao: string;
  onChange: (codigo: string) => void;
  onDescricao: (texto: string) => void;
  titulo?: string;
  ocultar?: string[]; // códigos que não podem ser escolhidos (ex.: vícios já acompanhados)
};

// Seletor de vício em "pílulas". Com "Outro", aparece o campo de descrição.
export default function VicioSelector(props: Props) {
  const { opcoes, valor, descricao, onChange, onDescricao, titulo, ocultar = [] } = props;
  return (
    <View>
      <Text style={styles.rotulo}>{titulo ?? "Qual vício você quer controlar?"}</Text>
      <View style={styles.grade}>
        {opcoes.filter((o) => !ocultar.includes(o.codigo)).map((opcao) => {
          const ativo = opcao.codigo === valor;
          return (
            <TouchableOpacity
              key={opcao.codigo}
              style={[styles.chip, ativo && styles.chipAtivo]}
              onPress={() => onChange(opcao.codigo)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
            >
              <Icone nome={ICONES[opcao.codigo] ?? "circle-outline"} tamanho={18} cor={ativo ? Colors.text : Colors.primaryLight} />
              <Text style={[styles.textoChip, ativo && styles.textoAtivo]}>{opcao.nome}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {valor === "OUTRO" && (
        <Campo
          icone="pencil-outline"
          placeholder="Qual? (ex.: café, compras)"
          value={descricao}
          onChangeText={onDescricao}
          maxLength={60}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, marginBottom: 10, marginTop: 6 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "rgba(22, 16, 70, 0.75)",
  },
  chipAtivo: { backgroundColor: Colors.primary, borderColor: Colors.primaryLight, boxShadow: "0 0 14px rgba(168, 85, 247, 0.6)" },
  textoChip: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13 },
  textoAtivo: { color: Colors.text, fontFamily: Fontes.semi },
});
