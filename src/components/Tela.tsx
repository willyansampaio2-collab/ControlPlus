import { ReactNode } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../styles/colors";

type Props = {
  children: ReactNode;
  centralizado?: boolean; // conteúdo no meio da tela (abertura, login)
  fundo?: "forte" | "suave"; // intensidade das ondas neon
  rolar?: boolean;
};

// Moldura comum: fundo com ondas neon (assets/images/fundo-neon.jpg), área segura e rolagem.
// A imagem fica em posição absoluta para não influenciar a altura da tela.
export default function Tela({ children, centralizado = false, fundo = "suave", rolar = true }: Props) {
  const conteudo = <View style={[styles.coluna, centralizado && styles.centralizado]}>{children}</View>;
  return (
    <View style={styles.fundo}>
      <Image
        source={require("../../assets/images/fundo-neon.jpg")}
        style={[StyleSheet.absoluteFill, styles.imagem, { opacity: fundo === "forte" ? 1 : 0.6 }]}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <SafeAreaView style={styles.area} edges={["top", "left", "right"]}>
        {rolar ? (
          <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
            {conteudo}
          </ScrollView>
        ) : (
          <View style={[styles.conteudo, styles.area]}>{conteudo}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: Colors.background, overflow: "hidden" },
  imagem: { width: "100%", height: "100%" },
  area: { flex: 1 },
  conteudo: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32, flexGrow: 1 },
  centralizado: { justifyContent: "center" },
  // Limita a largura no navegador/PWA em telas grandes.
  coluna: { flexGrow: 1, width: "100%", maxWidth: 480, alignSelf: "center" },
});
