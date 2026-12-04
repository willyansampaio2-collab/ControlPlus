import { Image } from "expo-image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import Icone from "../components/Icone";
import { Colors } from "../styles/colors";
import { DRIVER_NATIVO } from "../utils/animacao";
import { DESCRICAO_POSE, POSES, PROPORCAO_POSE } from "./assets";
import type { EstadoMascote } from "./tipos";

type Props = {
  estado: EstadoMascote;
  altura: number; // altura do personagem em pontos (a largura segue a proporção da arte)
  animar?: boolean; // false = pose parada (reduzir movimento ou fallback)
};

// Aparência de cada estado: cor do halo e do chão, e o ritmo da animação.
const VISUAL: Record<EstadoMascote, { halo: string; nucleo: string; chao: string; ciclo: number }> = {
  neutral: { halo: "rgba(157, 78, 221, 0.5)", nucleo: "rgba(157, 78, 221, 0.12)", chao: "rgba(124, 58, 237, 0.5)", ciclo: 2600 },
  happy: { halo: "rgba(34, 211, 238, 0.5)", nucleo: "rgba(34, 211, 238, 0.12)", chao: "rgba(34, 211, 238, 0.55)", ciclo: 900 },
  sad: { halo: "rgba(124, 58, 237, 0.3)", nucleo: "rgba(124, 58, 237, 0.1)", chao: "rgba(124, 58, 237, 0.35)", ciclo: 3200 },
};

const CORES_PARTICULAS = [Colors.accent, Colors.magenta, Colors.primaryLight, Colors.amarelo];

// Personagem animado em "2.5D": a arte é uma imagem renderizada (não um modelo 3D),
// e a profundidade vem de camadas animadas com o Animated do React Native:
// halo de luz atrás, sombra no chão que encolhe quando ele sobe, leve giro em
// perspectiva (rotateY) e, no estado feliz, partículas de luz.
// Roda no driver nativo no Android/iOS e em JS no navegador (DRIVER_NATIVO).
export default function CompanheiroAnimado({ estado, altura, animar = true }: Props) {
  const largura = Math.round(altura * PROPORCAO_POSE);
  const [falhou, setFalhou] = useState(false);
  const visual = VISUAL[estado];

  const ciclo = useRef(new Animated.Value(0)).current; // sobe/desce (0 → 1 → 0)
  const giro = useRef(new Animated.Value(0.5)).current; // perspectiva (0 a 1)
  const entrada = useRef(new Animated.Value(animar ? 0 : 1)).current;

  useEffect(() => {
    if (!animar) {
      ciclo.setValue(0);
      giro.setValue(0.5);
      entrada.setValue(1);
      return;
    }
    entrada.setValue(0);
    const animacoes = Animated.parallel([
      Animated.spring(entrada, { toValue: 1, friction: 6, tension: 70, useNativeDriver: DRIVER_NATIVO }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(ciclo, { toValue: 1, duration: visual.ciclo / 2, easing: Easing.out(Easing.quad), useNativeDriver: DRIVER_NATIVO }),
          Animated.timing(ciclo, { toValue: 0, duration: visual.ciclo / 2, easing: Easing.in(Easing.quad), useNativeDriver: DRIVER_NATIVO }),
          // No feliz, uma pausa entre os pulinhos deixa a comemoração mais natural.
          Animated.delay(estado === "happy" ? 380 : 0),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(giro, { toValue: 1, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: DRIVER_NATIVO }),
          Animated.timing(giro, { toValue: 0, duration: 2800, easing: Easing.inOut(Easing.sin), useNativeDriver: DRIVER_NATIVO }),
        ]),
      ),
    ]);
    animacoes.start();
    return () => animacoes.stop();
  }, [estado, animar, visual.ciclo, ciclo, giro, entrada]);

  // Quanto ele sobe em cada estado: pulo no feliz, flutuação leve no neutro e
  // quase nada no triste (que "afunda" um pouco e inclina a cabeça).
  const subida = estado === "happy" ? altura * 0.07 : estado === "neutral" ? altura * 0.025 : altura * 0.012;
  const translateY = Animated.add(
    ciclo.interpolate({ inputRange: [0, 1], outputRange: [0, -subida] }),
    entrada.interpolate({ inputRange: [0, 1], outputRange: [estado === "sad" ? -altura * 0.06 : altura * 0.12, 0] }),
  );
  const amplitudeGiro = estado === "happy" ? 10 : estado === "neutral" ? 7 : 4;
  const rotateY = giro.interpolate({ inputRange: [0, 1], outputRange: [`${-amplitudeGiro}deg`, `${amplitudeGiro}deg`] });
  const rotate =
    estado === "happy"
      ? ciclo.interpolate({ inputRange: [0, 1], outputRange: ["-2deg", "3deg"] })
      : estado === "sad"
        ? entrada.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-3deg"] })
        : "0deg";
  // Achata/estica de leve no pulo (squash & stretch) e "respira" no triste.
  const scaleY =
    estado === "happy"
      ? ciclo.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0.96, 1.03, 1] })
      : ciclo.interpolate({ inputRange: [0, 1], outputRange: [1, estado === "sad" ? 0.985 : 1.01] });
  const escalaEntrada = entrada.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });
  const opacidadeEntrada = entrada.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1], extrapolate: "clamp" });
  // Sombra no chão: menor e mais fraca quando o personagem está no alto.
  const escalaSombra = ciclo.interpolate({ inputRange: [0, 1], outputRange: [1, estado === "happy" ? 0.72 : 0.9] });
  const brilhoHalo = ciclo.interpolate({ inputRange: [0, 1], outputRange: [estado === "sad" ? 0.55 : 0.7, 1] });

  return (
    <View style={{ width: largura, height: altura }} accessible accessibilityRole="image" accessibilityLabel={DESCRICAO_POSE[estado]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.halo,
          {
            width: largura * 0.9,
            height: largura * 0.9,
            borderRadius: largura,
            left: largura * 0.05,
            top: altura * 0.08,
            backgroundColor: visual.nucleo, // centro quase transparente: parece luz, não um disco
            boxShadow: `0 0 ${Math.round(altura * 0.3)}px ${Math.round(altura * 0.06)}px ${visual.halo}`,
            opacity: Animated.multiply(brilhoHalo, opacidadeEntrada),
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.chao,
          {
            width: largura * 0.66,
            height: Math.max(4, altura * 0.035),
            left: largura * 0.17,
            backgroundColor: visual.chao,
            boxShadow: `0 0 ${Math.round(altura * 0.08)}px ${Math.round(altura * 0.02)}px ${visual.chao}`,
            opacity: Animated.multiply(opacidadeEntrada, 0.7),
            transform: [{ scaleX: escalaSombra }],
          },
        ]}
      />
      {estado === "happy" && animar && <Particulas largura={largura} altura={altura} />}
      <Animated.View
        style={{
          width: largura,
          height: altura,
          opacity: opacidadeEntrada,
          transform: [{ perspective: 800 }, { translateY }, { rotateY }, { rotate }, { scale: escalaEntrada }, { scaleY }],
        }}
      >
        {falhou ? (
          // Fallback: se a imagem não carregar, um ícone de robô mantém a reação compreensível.
          <View style={styles.fallback}>
            <Icone
              nome={estado === "happy" ? "robot-happy-outline" : estado === "sad" ? "robot-confused-outline" : "robot-outline"}
              tamanho={altura * 0.5}
              cor={Colors.primaryLight}
            />
          </View>
        ) : (
          <Image
            source={POSES[estado]}
            style={styles.imagem}
            contentFit="contain"
            transition={animar ? 180 : 0}
            onError={() => setFalhou(true)}
            accessibilityIgnoresInvertColors
          />
        )}
      </Animated.View>
    </View>
  );
}

// Pequenas faíscas de luz que sobem e somem em volta do personagem feliz.
function Particulas({ largura, altura }: { largura: number; altura: number }) {
  const valores = useRef(Array.from({ length: 8 }, () => new Animated.Value(0))).current;
  const posicoes = useMemo(
    () =>
      valores.map((_, i) => ({
        x: (i % 2 === 0 ? 0.04 : 0.78) * largura + ((i * 37) % 23),
        y: altura * (0.2 + ((i * 0.13) % 0.5)),
        tamanho: 6 + (i % 3) * 3,
        cor: CORES_PARTICULAS[i % CORES_PARTICULAS.length],
      })),
    [valores, largura, altura],
  );

  useEffect(() => {
    const animacoes = Animated.parallel(
      valores.map((v, i) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(i * 170),
            Animated.timing(v, { toValue: 1, duration: 1300, easing: Easing.out(Easing.quad), useNativeDriver: DRIVER_NATIVO }),
            Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: DRIVER_NATIVO }),
          ]),
        ),
      ),
    );
    animacoes.start();
    return () => animacoes.stop();
  }, [valores]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {valores.map((v, i) => {
        const p = posicoes[i];
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: p.x,
              top: p.y,
              width: p.tamanho,
              height: p.tamanho,
              borderRadius: 2,
              backgroundColor: p.cor,
              boxShadow: `0 0 10px ${p.cor}`,
              opacity: v.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
              transform: [
                { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -altura * 0.18] }) },
                { rotate: "45deg" },
                { scale: v.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.4, 1, 0.6] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  halo: { position: "absolute" },
  chao: { position: "absolute", bottom: 2, borderRadius: 999 },
  imagem: { width: "100%", height: "100%" },
  fallback: { flex: 1, alignItems: "center", justifyContent: "center" },
});
