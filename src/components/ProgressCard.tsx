import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Colors } from "../styles/colors";

type Props = {
  valor: number; // número grande no centro (ex.: dias da sequência)
  progresso: number; // de 0 a 1, preenche o anel
  rotulo: string;
  rodape: string;
};

export default function ProgressCard({ valor, progresso, rotulo, rodape }: Props) {
  const size = 280;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const preenchido = Math.min(Math.max(progresso, 0), 1);

  return (
    <View style={styles.container}>
      <Svg width={size} height={size}>
        <Circle
          stroke="#28144E"
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />

        <Circle
          stroke={Colors.primaryLight}
          fill="none"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference}`}
          strokeDashoffset={circumference * (1 - preenchido)}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>

      <View style={styles.content}>
        <Text style={styles.label}>{rotulo}</Text>

        <Text style={styles.days}>{valor}</Text>

        <Text style={styles.footer}>{rodape}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 30,
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    position: "absolute",
    alignItems: "center",
  },

  label: {
    color: Colors.textSecondary,
    letterSpacing: 3,
    fontSize: 14,
    marginBottom: 10,
  },

  days: {
    color: Colors.text,
    fontSize: 72,
    fontWeight: "300",
  },

  footer: {
    color: Colors.primaryLight,
    fontSize: 18,
    fontWeight: "600",
    marginTop: 10,
  },
});
