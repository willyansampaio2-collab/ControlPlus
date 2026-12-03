import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { Degrades } from "../styles/colors";

// Barra fina com degradê (roxo→ciano ou roxo→magenta), como nas metas do modelo.
export default function BarraProgresso({ percentual, rosa = false }: { percentual: number; rosa?: boolean }) {
  const largura = `${Math.min(Math.max(percentual, 0), 100)}%` as const;
  return (
    <View style={styles.trilho} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(percentual) }}>
      <LinearGradient
        colors={rosa ? Degrades.barraRosa : Degrades.barra}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={[styles.cheio, { width: largura }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  trilho: { height: 8, borderRadius: 4, backgroundColor: "rgba(60, 52, 140, 0.45)", overflow: "hidden" },
  cheio: { height: "100%", borderRadius: 4, boxShadow: "0 0 10px rgba(168, 85, 247, 0.8)" },
});
