import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";

type Props<T extends string> = { opcoes: { valor: T; rotulo: string }[]; valor: T; onChange: (valor: T) => void };

// Filtros em "pílulas" (Tudo/Metas/Conquistas, 7/30/90 dias). O ativo fica em degradê roxo.
export default function Chips<T extends string>({ opcoes, valor, onChange }: Props<T>) {
  return (
    <View style={styles.linha} accessibilityRole="tablist">
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === valor;
        return (
          <TouchableOpacity
            key={opcao.valor}
            style={styles.toque}
            onPress={() => onChange(opcao.valor)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
          >
            {ativo ? (
              <LinearGradient colors={["#9333EA", "#6D28D9"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.chip, styles.ativo]}>
                <Text style={[styles.texto, styles.textoAtivo]}>{opcao.rotulo}</Text>
              </LinearGradient>
            ) : (
              <View style={styles.chip}>
                <Text style={styles.texto}>{opcao.rotulo}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}


const styles = StyleSheet.create({
  linha: { flexDirection: "row", gap: 8, marginBottom: 16 },
  toque: { flex: 1 },
  chip: {
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(26, 20, 80, 0.85)",
    borderWidth: 1,
    borderColor: "rgba(92, 80, 200, 0.25)",
  },
  ativo: { borderColor: Colors.primaryLight, boxShadow: "0 0 16px rgba(168, 85, 247, 0.6)" },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.media, fontSize: 12 },
  textoAtivo: { color: Colors.text },
});
