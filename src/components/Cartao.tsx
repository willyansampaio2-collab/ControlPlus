import { ReactNode } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";

// Cartão "vidro" do modelo: azul-escuro translúcido com borda suave.
export default function Cartao({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.cartao, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  cartao: {
    backgroundColor: "rgba(20, 15, 62, 0.82)",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(92, 80, 200, 0.28)",
    padding: 16,
    marginBottom: 12,
    boxShadow: "0 8px 28px rgba(20, 10, 80, 0.45)",
  },
});
