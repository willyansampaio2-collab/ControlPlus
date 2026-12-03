import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { Colors } from "../styles/colors";
import Icone from "./Icone";

// Avatar padrão (o app ainda não guarda foto): silhueta clara num círculo com borda neon.
export default function Avatar({ tamanho = 48, selo = false }: { tamanho?: number; selo?: boolean }) {
  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <LinearGradient
        colors={["#C4B5FD", "#7C3AED"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.circulo, { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }]}
      >
        <Icone nome="account" tamanho={tamanho * 0.78} cor="#EDE9FE" />
      </LinearGradient>
      {selo && (
        // Selo decorativo do modelo; troca de foto ainda não existe.
        <View style={[styles.selo, { width: tamanho * 0.3, height: tamanho * 0.3, borderRadius: tamanho * 0.15 }]}>
          <Icone nome="camera" tamanho={tamanho * 0.16} cor={Colors.text} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circulo: {
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "rgba(199, 125, 255, 0.7)",
    boxShadow: "0 0 18px rgba(168, 85, 247, 0.55)",
  },
  selo: {
    position: "absolute",
    right: -2,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.azul,
    borderWidth: 2,
    borderColor: Colors.background,
  },
});
