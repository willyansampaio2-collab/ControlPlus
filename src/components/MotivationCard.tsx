import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { fraseDoDia } from "../utils/frases";
import Cartao from "./Cartao";

export default function MotivationCard() {
  return (
    <Cartao>
      <View style={styles.linha}>
        <Ionicons name="sparkles" size={18} color={Colors.primaryLight} />
        <Text style={styles.rotulo}>MOTIVAÇÃO</Text>
      </View>
      <Text style={styles.frase}>{fraseDoDia()}</Text>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 },
  rotulo: { color: Colors.primaryLight, fontWeight: "700", letterSpacing: 1.5, fontSize: 12 },
  frase: { color: Colors.text, fontSize: 17, lineHeight: 24 },
});
