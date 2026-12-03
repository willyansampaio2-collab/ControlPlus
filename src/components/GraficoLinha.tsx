import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";

type Props = { valores: number[]; rotulos: string[]; altura?: number };

// Gráfico de linha do "Seu progresso": linha ciano→magenta, pontos e área com brilho.
export default function GraficoLinha({ valores, rotulos, altura = 110 }: Props) {
  const [largura, setLargura] = useState(0);
  const margem = 8;
  // Escala entre o menor e o maior valor, para a subida aparecer mesmo com pouca variação.
  const minimo = Math.min(...valores, 0) === 0 && Math.max(...valores) === 0 ? 0 : Math.min(...valores);
  const faixa = Math.max(1, Math.max(...valores) - minimo);
  const passo = valores.length > 1 ? (largura - margem * 2) / (valores.length - 1) : 0;
  const pontos = valores.map((v, i) => ({
    x: margem + i * passo,
    y: margem + (altura - margem * 2) * (1 - (v - minimo) / faixa) * 0.85 + (altura - margem * 2) * 0.1,
  }));
  const linha = pontos.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const area = pontos.length ? `${linha} L${pontos[pontos.length - 1].x},${altura} L${pontos[0].x},${altura} Z` : "";

  return (
    <View onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}>
      {largura > 0 && (
        <Svg width={largura} height={altura}>
          <Defs>
            <LinearGradient id="degradeLinha" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={Colors.accent} />
              <Stop offset="1" stopColor={Colors.magenta} />
            </LinearGradient>
            <LinearGradient id="degradeArea" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={Colors.glow} stopOpacity="0.35" />
              <Stop offset="1" stopColor={Colors.glow} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d={area} fill="url(#degradeArea)" />
          <Path d={linha} stroke="url(#degradeLinha)" strokeWidth={3} fill="none" strokeLinejoin="round" />
          {pontos.map((p, i) => (
            <Circle key={i} cx={p.x} cy={p.y} r={4} fill={i < pontos.length / 2 ? Colors.accent : Colors.magenta} />
          ))}
        </Svg>
      )}
      <View style={styles.rotulos}>
        {rotulos.map((r, i) => (
          <Text key={i} style={styles.rotulo}>
            {r}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rotulos: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 11, width: 30, textAlign: "center" },
});
