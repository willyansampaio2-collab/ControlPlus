import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { Degrades } from "../styles/colors";

type Props = {
  percentual: number; // 0 a 100
  tamanho?: number;
  espessura?: number;
  children?: ReactNode; // texto no centro
};

// Anel de progresso com degradê ciano → roxo → magenta.
export default function AnelProgresso({ percentual, tamanho = 150, espessura = 12, children }: Props) {
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;
  const preenchido = Math.min(Math.max(percentual, 0), 100) / 100;
  const centro = tamanho / 2;

  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <Svg width={tamanho} height={tamanho}>
        <Defs>
          <LinearGradient id="degradeAnel" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={Degrades.anel[0]} />
            <Stop offset="0.55" stopColor={Degrades.anel[1]} />
            <Stop offset="1" stopColor={Degrades.anel[2]} />
          </LinearGradient>
        </Defs>
        <Circle cx={centro} cy={centro} r={raio} stroke="#1E1A55" strokeWidth={espessura} fill="none" />
        <Circle
          cx={centro}
          cy={centro}
          r={raio}
          stroke="url(#degradeAnel)"
          strokeWidth={espessura}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circunferencia}`}
          strokeDashoffset={circunferencia * (1 - preenchido)}
          // Começa no topo do círculo (sem "rotation/origin", que geram aviso no navegador).
          transform={`rotate(-90 ${centro} ${centro})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.centro]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: "center", justifyContent: "center" },
});
