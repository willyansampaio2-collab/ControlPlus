import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import { DRIVER_NATIVO } from "../utils/animacao";
import type { Nivel } from "../utils/gamificacao";
import BarraProgresso from "./BarraProgresso";
import Cartao from "./Cartao";

// Nível e XP do usuário, com o emoji do nível "respirando" para chamar atenção.
export default function CartaoNivel({ nivel, xp }: { nivel: Nivel; xp: number }) {
  const pulso = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animacao = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: DRIVER_NATIVO }),
        Animated.timing(pulso, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: DRIVER_NATIVO }),
      ]),
    );
    animacao.start();
    return () => animacao.stop();
  }, [pulso]);

  return (
    <Cartao style={styles.cartao}>
      <Animated.View
        style={[styles.medalha, { transform: [{ scale: pulso.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }]}
      >
        <Text style={styles.emoji}>{nivel.emoji}</Text>
        <Text style={styles.numero}>{nivel.numero}</Text>
      </Animated.View>
      <View style={{ flex: 1, gap: 6 }}>
        <View style={styles.linha}>
          <Text style={styles.titulo}>{nivel.titulo}</Text>
          <Text style={styles.xp}>{xp} XP</Text>
        </View>
        <BarraProgresso percentual={nivel.percentual} rosa />
        <Text style={styles.legenda}>
          {nivel.xpParaProximo ? `Faltam ${nivel.xpParaProximo - nivel.xpNoNivel} XP para o nível ${nivel.numero + 1}` : "Você chegou ao nível máximo!"}
        </Text>
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  cartao: { flexDirection: "row", alignItems: "center", gap: 14 },
  medalha: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(224, 64, 251, 0.15)",
    borderWidth: 2,
    borderColor: Colors.magenta,
    boxShadow: "0 0 18px rgba(224, 64, 251, 0.6)",
  },
  emoji: { fontSize: 22 },
  numero: { position: "absolute", bottom: -8, color: Colors.text, fontFamily: Fontes.negrito, fontSize: 12, backgroundColor: Colors.magenta, borderRadius: 8, paddingHorizontal: 6, overflow: "hidden" },
  linha: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16 },
  xp: { color: Colors.accent, fontFamily: Fontes.semi, fontSize: 13 },
  legenda: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
});
