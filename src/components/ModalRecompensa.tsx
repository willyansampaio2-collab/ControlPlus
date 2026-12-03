import { useEffect, useRef } from "react";
import { Animated, Easing, Modal, StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import type { ConquistaApi } from "../types/api";
import { DRIVER_NATIVO } from "../utils/animacao";
import type { Nivel } from "../utils/gamificacao";
import BarraProgresso from "./BarraProgresso";
import Confete from "./Confete";
import PrimaryButton from "./PrimaryButton";

export type Recompensa = {
  xp: number; // XP ganho com este registro (dia + conquistas)
  conquistas: ConquistaApi[];
  nivel: Nivel; // nível depois do registro
  subiuDeNivel: boolean;
  cumpriu: boolean; // dia sem recaída?
};

// Tela de recompensa depois do registro: XP ganho, conquistas novas e, se for o
// caso, o novo nível. Com conquista ou novo nível, cai confete.
export default function ModalRecompensa({ recompensa, onFechar }: { recompensa: Recompensa | null; onFechar: () => void }) {
  const escala = useRef(new Animated.Value(0.6)).current;
  const brilho = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!recompensa) return;
    escala.setValue(0.6);
    Animated.spring(escala, { toValue: 1, friction: 5, tension: 120, useNativeDriver: DRIVER_NATIVO }).start();
    const pulso = Animated.loop(
      Animated.sequence([
        Animated.timing(brilho, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: DRIVER_NATIVO }),
        Animated.timing(brilho, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: DRIVER_NATIVO }),
      ]),
    );
    pulso.start();
    return () => pulso.stop();
  }, [recompensa, escala, brilho]);

  if (!recompensa) return null;
  const festa = recompensa.conquistas.length > 0 || recompensa.subiuDeNivel || recompensa.cumpriu;
  const { nivel } = recompensa;

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onFechar}>
      <View style={styles.fundo}>
        {festa && <Confete />}
        <Animated.View style={[styles.cartao, { transform: [{ scale: escala }] }]}>
          <Animated.Text
            style={[styles.emoji, { transform: [{ scale: brilho.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] }]}
          >
            {recompensa.subiuDeNivel ? "🆙" : recompensa.conquistas.length > 0 ? "🏆" : recompensa.cumpriu ? "⭐" : "💜"}
          </Animated.Text>
          <Text style={styles.titulo}>
            {recompensa.subiuDeNivel ? `Nível ${nivel.numero}!` : recompensa.cumpriu ? "Mais um dia vencido!" : "Obrigado pela sinceridade"}
          </Text>
          {!recompensa.cumpriu && <Text style={styles.texto}>Registrar a recaída também é progresso. Amanhã é um novo começo.</Text>}
          <Text style={styles.xp}>+{recompensa.xp} XP</Text>

          {recompensa.conquistas.map((c) => (
            <View key={c.codigo} style={styles.conquista}>
              <Text style={styles.trofeu}>🏆</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.nomeConquista}>{c.titulo}</Text>
                <Text style={styles.descricao}>{c.descricao}</Text>
              </View>
              <Text style={styles.xpConquista}>+{c.xp}</Text>
            </View>
          ))}

          <View style={styles.nivel}>
            <Text style={styles.nomeNivel}>
              {nivel.emoji} Nível {nivel.numero} · {nivel.titulo}
            </Text>
            <BarraProgresso percentual={nivel.percentual} />
            <Text style={styles.descricao}>
              {nivel.xpParaProximo ? `${nivel.xpNoNivel}/${nivel.xpParaProximo} XP para o próximo nível` : "Nível máximo!"}
            </Text>
          </View>

          <PrimaryButton titulo="Continuar" seta onPress={onFechar} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: "rgba(3, 2, 18, 0.82)", justifyContent: "center", alignItems: "center", padding: 20 },
  cartao: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Colors.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: 22,
    alignItems: "stretch",
    boxShadow: "0 0 40px rgba(168, 85, 247, 0.55)",
  },
  emoji: { fontSize: 56, textAlign: "center" },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 22, textAlign: "center", marginTop: 6 },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, textAlign: "center", marginTop: 4 },
  xp: { color: Colors.accent, fontFamily: Fontes.negrito, fontSize: 30, textAlign: "center", marginVertical: 10, textShadowColor: "rgba(34, 211, 238, 0.8)", textShadowRadius: 14 },
  conquista: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(250, 204, 21, 0.08)",
    borderColor: "rgba(250, 204, 21, 0.4)",
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  trofeu: { fontSize: 26 },
  nomeConquista: { color: Colors.amarelo, fontFamily: Fontes.semi, fontSize: 14 },
  descricao: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 4 },
  xpConquista: { color: Colors.amarelo, fontFamily: Fontes.semi, fontSize: 13 },
  nivel: { marginTop: 8, gap: 6 },
  nomeNivel: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
});
