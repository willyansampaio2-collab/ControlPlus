import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Linking, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Icone from "../../src/components/Icone";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { DRIVER_NATIVO } from "../../src/utils/animacao";

// Respiração 4-4-6: inspirar, segurar e soltar devagar acalma o corpo na hora da vontade.
const FASES = [
  { texto: "Inspire", segundos: 4, escala: 1 },
  { texto: "Segure", segundos: 4, escala: 1 },
  { texto: "Solte devagar", segundos: 6, escala: 0.55 },
];

const DISTRACOES = [
  { emoji: "💧", texto: "Beba um copo de água gelada, bem devagar." },
  { emoji: "🚶", texto: "Caminhe 5 minutos, mesmo que seja dentro de casa." },
  { emoji: "📱", texto: "Mande mensagem para alguém de confiança." },
  { emoji: "🎵", texto: "Coloque uma música que você ama e cante junto." },
  { emoji: "🧊", texto: "Lave o rosto com água fria." },
  { emoji: "✍️", texto: "Escreva por que você começou essa jornada." },
  { emoji: "🍎", texto: "Coma uma fruta ou masque um chiclete." },
  { emoji: "🧩", texto: "Jogue algo rápido ou resolva um quebra-cabeça." },
];

const DURACAO_SOS = 120; // a vontade costuma diminuir em poucos minutos

function vibrar() {
  if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

export default function Sos() {
  const [fase, setFase] = useState(0);
  const [restante, setRestante] = useState(DURACAO_SOS);
  const [distracao, setDistracao] = useState(() => Math.floor(Math.random() * DISTRACOES.length));
  const escala = useRef(new Animated.Value(0.55)).current;

  // Cada fase anima o círculo e agenda a próxima.
  useEffect(() => {
    const atual = FASES[fase];
    vibrar();
    Animated.timing(escala, {
      toValue: atual.escala,
      duration: atual.segundos * 1000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: DRIVER_NATIVO,
    }).start();
    const id = setTimeout(() => setFase((fase + 1) % FASES.length), atual.segundos * 1000);
    return () => clearTimeout(id);
  }, [fase, escala]);

  useEffect(() => {
    const id = setInterval(() => setRestante((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  const minutos = Math.floor(restante / 60);
  const segundos = String(restante % 60).padStart(2, "0");
  const item = DISTRACOES[distracao];

  return (
    <Tela>
      <CabecalhoTela titulo="Modo SOS" voltar />
      <Text style={styles.intro}>Essa vontade é passageira. Respire comigo por {DURACAO_SOS / 60} minutos.</Text>

      <View style={styles.palco}>
        <Animated.View style={[styles.halo, { transform: [{ scale: escala }] }]} />
        <Animated.View style={[styles.circulo, { transform: [{ scale: escala }] }]}>
          <Text style={styles.fase}>{FASES[fase].texto}</Text>
        </Animated.View>
      </View>

      <Text style={styles.tempo} accessibilityLiveRegion="polite">
        {restante > 0 ? `${minutos}:${segundos}` : "Você conseguiu! 💪"}
      </Text>
      <Text style={styles.legenda}>{restante > 0 ? "até a vontade diminuir" : "A vontade passou. Siga firme!"}</Text>

      <Cartao style={styles.distracao}>
        <Text style={styles.emoji}>{item.emoji}</Text>
        <Text style={styles.textoDistracao}>{item.texto}</Text>
        <TouchableOpacity
          onPress={() => setDistracao((distracao + 1) % DISTRACOES.length)}
          accessibilityLabel="Outra ideia"
          hitSlop={10}
        >
          <Icone nome="refresh" tamanho={24} cor={Colors.accent} />
        </TouchableOpacity>
      </Cartao>

      <PrimaryButton titulo="A vontade passou" icone="arm-flex" onPress={() => router.back()} />

      <TouchableOpacity style={styles.ajuda} onPress={() => Linking.openURL("tel:188").catch(() => {})}>
        <Icone nome="phone-outline" tamanho={18} cor={Colors.textSecondary} />
        <Text style={styles.textoAjuda}>Precisa conversar? CVV, ligação gratuita: 188</Text>
      </TouchableOpacity>
    </Tela>
  );
}

const TAMANHO = 220;

const styles = StyleSheet.create({
  intro: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 14, textAlign: "center", marginTop: -6 },
  palco: { height: TAMANHO + 40, alignItems: "center", justifyContent: "center", marginVertical: 10 },
  halo: {
    position: "absolute",
    width: TAMANHO + 30,
    height: TAMANHO + 30,
    borderRadius: (TAMANHO + 30) / 2,
    backgroundColor: "rgba(34, 211, 238, 0.12)",
    boxShadow: "0 0 50px rgba(34, 211, 238, 0.5)",
  },
  circulo: {
    width: TAMANHO,
    height: TAMANHO,
    borderRadius: TAMANHO / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(124, 58, 237, 0.35)",
    borderWidth: 2,
    borderColor: Colors.accent,
    boxShadow: "0 0 30px rgba(168, 85, 247, 0.7)",
  },
  fase: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 22, textAlign: "center" },
  tempo: { color: Colors.text, fontFamily: Fontes.negrito, fontSize: 34, textAlign: "center" },
  legenda: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, textAlign: "center", marginBottom: 16 },
  distracao: { flexDirection: "row", alignItems: "center", gap: 12 },
  emoji: { fontSize: 30 },
  textoDistracao: { flex: 1, color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
  ajuda: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 18 },
  textoAjuda: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
});
