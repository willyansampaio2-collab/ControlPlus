import { LinearGradient } from "expo-linear-gradient";
import { ReactNode, useEffect, useRef } from "react";
import { Animated, Easing, Modal, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useReduzirMovimento } from "../hooks/useReduzirMovimento";
import CompanheiroAnimado from "../mascote/CompanheiroAnimado";
import { escolherMensagem, type MensagemMascote } from "../mascote/mensagens";
import { estadoDoEvento, type ContextoRegistro, type TipoEventoMascote } from "../mascote/tipos";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import { DRIVER_NATIVO } from "../utils/animacao";
import Confete from "./Confete";
import Icone from "./Icone";
import PrimaryButton from "./PrimaryButton";

type Props = {
  type: TipoEventoMascote; // "progress" (dia sem recaída) ou "relapse" (recaída)
  onClose: () => void; // chamado depois da animação de saída
  message?: MensagemMascote; // sem ela, a mensagem é escolhida pelo contexto
  context?: ContextoRegistro; // o que se sabe do registro confirmado
  celebrate?: boolean; // confete (só no progresso e sem "reduzir movimento")
  children?: ReactNode; // conteúdo extra abaixo da mensagem (ex.: XP e conquistas)
};

// Reação do Companheiro ControlPlus a um registro JÁ confirmado pela API.
// O componente não fala com a API: quem decide quando mostrá-lo é a tela que
// recebeu a resposta de sucesso (ver app/(conta)/registrar.tsx e mascote/reacao.ts).
//
// Uso: <ProgressMascotModal type="progress" context={...} onClose={...} />
export default function ProgressMascotModal({ type, onClose, message, context, celebrate = false, children }: Props) {
  const reduzir = useReduzirMovimento();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const aparecer = useRef(new Animated.Value(0)).current;
  const fechando = useRef(false);

  const estado = estadoDoEvento(type);
  const mensagem = message ?? escolherMensagem(type, context);
  // O personagem se adapta à tela: nunca maior que ~30% da altura nem que metade da largura.
  const alturaMascote = Math.round(Math.max(110, Math.min(230, height * 0.3, width * 0.55)));
  const alturaMaxima = height - insets.top - insets.bottom - 32;

  useEffect(() => {
    fechando.current = false;
    aparecer.setValue(0);
    Animated.timing(aparecer, {
      toValue: 1,
      duration: reduzir ? 150 : 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: DRIVER_NATIVO,
    }).start();
  }, [type, aparecer, reduzir]);

  // Saída suave e só então avisa a tela. O ref evita fechar duas vezes (toque duplo).
  function fechar() {
    if (fechando.current) return;
    fechando.current = true;
    Animated.timing(aparecer, {
      toValue: 0,
      duration: reduzir ? 100 : 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: DRIVER_NATIVO,
    }).start(() => onClose());
  }

  const feliz = estado === "happy";
  return (
    <Modal transparent visible animationType="none" onRequestClose={fechar} statusBarTranslucent>
      <Animated.View style={[styles.fundo, vidroWeb, { opacity: aparecer }]} accessibilityViewIsModal>
        {feliz && celebrate && !reduzir && <Confete quantidade={45} />}
        <Animated.View
          style={[
            styles.cartao,
            feliz ? styles.cartaoFeliz : styles.cartaoTriste,
            { maxHeight: alturaMaxima },
            {
              transform: [
                { scale: aparecer.interpolate({ inputRange: [0, 1], outputRange: [reduzir ? 1 : 0.92, 1] }) },
                { translateY: aparecer.interpolate({ inputRange: [0, 1], outputRange: [reduzir ? 0 : 24, 0] }) },
              ],
            },
          ]}
        >
          {/* Reflexo do vidro: degradê claro no topo do cartão. */}
          <LinearGradient
            pointerEvents="none"
            colors={feliz ? ["rgba(34, 211, 238, 0.16)", "rgba(255, 255, 255, 0)"] : ["rgba(199, 125, 255, 0.12)", "rgba(255, 255, 255, 0)"]}
            style={styles.reflexo}
          />
          <ScrollView contentContainerStyle={styles.conteudo} showsVerticalScrollIndicator={false} bounces={false}>
            <View style={[styles.selo, feliz ? styles.seloFeliz : styles.seloTriste]}>
              <Icone nome={feliz ? "check-circle-outline" : "heart-outline"} tamanho={16} cor={feliz ? Colors.accent : Colors.primaryLight} />
              <Text style={[styles.textoSelo, { color: feliz ? Colors.accent : Colors.primaryLight }]}>
                {feliz ? "Progresso registrado" : "Recaída registrada"}
              </Text>
            </View>

            <CompanheiroAnimado estado={estado} altura={alturaMascote} animar={!reduzir} />

            <View accessibilityLiveRegion="polite" accessible accessibilityLabel={`${mensagem.titulo} ${mensagem.texto}`}>
              <Text style={[styles.titulo, feliz ? styles.tituloFeliz : styles.tituloTriste]}>{mensagem.titulo}</Text>
              <Text style={styles.texto}>{mensagem.texto}</Text>
            </View>

            {children && <View style={styles.extra}>{children}</View>}
          </ScrollView>
          {/* Fora da rolagem: o botão fica sempre visível, mesmo em telas baixas. */}
          <View style={styles.botao}>
            <PrimaryButton titulo="Continuar" seta onPress={fechar} />
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

// Desfoque do fundo (glassmorphism). O navegador faz com CSS; no Android/iOS o
// fundo escuro translúcido e o cartão semitransparente dão o mesmo efeito sem
// instalar expo-blur (desfoque nativo é caro em celulares mais simples).
const vidroWeb = Platform.OS === "web" ? ({ backdropFilter: "blur(10px)" } as object) : null;

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: "rgba(3, 2, 18, 0.78)", justifyContent: "center", alignItems: "center", padding: 16 },
  cartao: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 28,
    borderWidth: 1,
    backgroundColor: "rgba(22, 16, 70, 0.82)",
    overflow: "hidden",
  },
  cartaoFeliz: { borderColor: "rgba(34, 211, 238, 0.55)", boxShadow: "0 0 40px rgba(34, 211, 238, 0.35)" },
  cartaoTriste: { borderColor: "rgba(168, 85, 247, 0.45)", boxShadow: "0 0 32px rgba(124, 58, 237, 0.3)" },
  reflexo: { position: "absolute", top: 0, left: 0, right: 0, height: 140 },
  conteudo: { padding: 22, paddingBottom: 8, alignItems: "center" },
  selo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 8,
  },
  seloFeliz: { borderColor: "rgba(34, 211, 238, 0.5)", backgroundColor: "rgba(34, 211, 238, 0.1)" },
  seloTriste: { borderColor: "rgba(199, 125, 255, 0.45)", backgroundColor: "rgba(157, 78, 221, 0.12)" },
  textoSelo: { fontFamily: Fontes.semi, fontSize: 12, letterSpacing: 0.4 },
  titulo: { fontFamily: Fontes.semi, fontSize: 22, textAlign: "center", marginTop: 12 },
  tituloFeliz: { color: Colors.text, textShadowColor: "rgba(34, 211, 238, 0.7)", textShadowRadius: 12 },
  tituloTriste: { color: Colors.text, textShadowColor: "rgba(168, 85, 247, 0.6)", textShadowRadius: 10 },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 15, lineHeight: 22, textAlign: "center", marginTop: 6 },
  extra: { alignSelf: "stretch", marginTop: 10 },
  botao: { paddingHorizontal: 22, paddingBottom: 20 },
});
