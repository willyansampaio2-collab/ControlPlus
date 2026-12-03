import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";

type Props = {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: "primario" | "contorno";
  icone?: ComponentProps<typeof Ionicons>["name"];
};

// Botão padrão do app. "primario" tem degradê roxo; "contorno" é só a borda.
export default function PrimaryButton({ titulo, onPress, carregando = false, variante = "primario", icone }: Props) {
  const conteudo = carregando ? (
    <ActivityIndicator color={Colors.text} />
  ) : (
    <View style={styles.linha}>
      {icone && <Ionicons name={icone} size={20} color={Colors.text} />}
      <Text style={styles.texto}>{titulo}</Text>
    </View>
  );

  return (
    <TouchableOpacity onPress={onPress} disabled={carregando} activeOpacity={0.85} style={styles.toque}>
      {variante === "primario" ? (
        <LinearGradient colors={[Colors.glow, Colors.primary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.botao}>
          {conteudo}
        </LinearGradient>
      ) : (
        <View style={[styles.botao, styles.contorno]}>{conteudo}</View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toque: { marginTop: 10 },
  botao: { minHeight: 56, borderRadius: 18, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  contorno: { borderWidth: 1, borderColor: Colors.primaryLight },
  linha: { flexDirection: "row", alignItems: "center", gap: 10 },
  texto: { color: Colors.text, fontSize: 17, fontWeight: "700" },
});
