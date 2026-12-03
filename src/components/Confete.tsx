import { useEffect, useMemo, useRef } from "react";
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from "react-native";
import { DRIVER_NATIVO } from "../utils/animacao";

const CORES = ["#22D3EE", "#A855F7", "#E040FB", "#FACC15", "#22C55E", "#3B82F6"];

type Pedaco = { x: number; deriva: number; giro: number; atraso: number; cor: string; largura: number; redondo: boolean };

// Chuva de confete feita só com Animated (sem biblioteca extra).
// Cada pedaço cai da parte de cima, balança para o lado e gira.
export default function Confete({ quantidade = 60, duracao = 2600 }: { quantidade?: number; duracao?: number }) {
  const { width, height } = useWindowDimensions();
  const progresso = useRef(new Animated.Value(0)).current;

  const pedacos = useMemo<Pedaco[]>(
    () =>
      Array.from({ length: quantidade }, (_, i) => ({
        x: Math.random() * width,
        deriva: (Math.random() - 0.5) * 160,
        giro: 360 + Math.random() * 720,
        atraso: Math.random() * 0.35,
        cor: CORES[i % CORES.length],
        largura: 6 + Math.random() * 6,
        redondo: i % 3 === 0,
      })),
    [quantidade, width],
  );

  useEffect(() => {
    Animated.timing(progresso, {
      toValue: 1,
      duration: duracao,
      easing: Easing.out(Easing.quad),
      useNativeDriver: DRIVER_NATIVO,
    }).start();
  }, [progresso, duracao]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pedacos.map((p, i) => {
        // Cada pedaço começa um pouco depois do anterior (atraso) e termina junto.
        const local = progresso.interpolate({ inputRange: [0, p.atraso, 1], outputRange: [0, 0, 1], extrapolate: "clamp" });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: p.x,
              top: -20,
              width: p.largura,
              height: p.redondo ? p.largura : p.largura * 1.8,
              borderRadius: p.redondo ? p.largura / 2 : 2,
              backgroundColor: p.cor,
              opacity: local.interpolate({ inputRange: [0, 0.05, 0.85, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateY: local.interpolate({ inputRange: [0, 1], outputRange: [0, height + 40] }) },
                { translateX: local.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, p.deriva, p.deriva * 0.4] }) },
                { rotate: local.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.giro}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
