import { Image, StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";

type Props = { tamanho?: number; horizontal?: boolean };

// Símbolo + nome "ControlPlus" ("Plus" em roxo), como no modelo.
export default function Logo({ tamanho = 110, horizontal = false }: Props) {
  const fonte = horizontal ? tamanho * 0.55 : tamanho * 0.3;
  return (
    <View style={[styles.base, horizontal && styles.horizontal]}>
      <Image source={require("../../assets/images/logo.png")} style={{ width: tamanho, height: tamanho }} />
      <Text style={[styles.nome, { fontSize: fonte, marginTop: horizontal ? 0 : 8 }]}>
        Control<Text style={styles.plus}>Plus</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center" },
  horizontal: { flexDirection: "row", gap: 6 },
  nome: { color: Colors.text, fontFamily: Fontes.semi, letterSpacing: -0.5 },
  plus: { color: Colors.primaryLight },
});
