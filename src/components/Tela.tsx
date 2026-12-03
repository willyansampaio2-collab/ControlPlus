import { LinearGradient } from "expo-linear-gradient";
import { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../styles/colors";

type Props = {
  children: ReactNode;
  centralizado?: boolean; // para telas curtas, como login
};

// Moldura comum de todas as telas: fundo em degradê com as cores do sistema,
// área segura (notch) e rolagem.
export default function Tela({ children, centralizado = false }: Props) {
  return (
    <LinearGradient colors={[Colors.backgroundSecondary, Colors.background]} style={styles.fundo}>
      <SafeAreaView style={styles.fundo} edges={["top", "left", "right"]}>
        <ScrollView
          contentContainerStyle={[styles.conteudo, centralizado && styles.centralizado]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.coluna}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1 },
  conteudo: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  centralizado: { justifyContent: "center" },
  // Limita a largura no navegador/PWA em telas grandes.
  coluna: { width: "100%", maxWidth: 520, alignSelf: "center" },
});
