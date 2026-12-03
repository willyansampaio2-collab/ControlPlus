import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import Cartao from "./Cartao";

type Props = {
  vicioNome: string | null;
  // null = ainda não registrou hoje; true/false = registrou (cumpriu ou recaiu)
  hoje: boolean | null;
};

// "Foco de hoje": lembra o vício acompanhado e mostra se o dia já foi registrado.
export default function FocusCard({ vicioNome, hoje }: Props) {
  const status =
    hoje === null
      ? { icone: "flag" as const, cor: Colors.textSecondary, texto: "Você ainda não registrou o dia de hoje." }
      : hoje
        ? { icone: "checkmark-circle" as const, cor: Colors.success, texto: "Dia registrado: você conseguiu!" }
        : { icone: "alert-circle" as const, cor: Colors.error, texto: "Recaída registrada. Amanhã é um novo começo." };

  return (
    <Cartao>
      <Text style={styles.rotulo}>FOCO DE HOJE</Text>
      <Text style={styles.vicio}>{vicioNome ? `Livre de: ${vicioNome}` : "Escolha seu vício no Perfil"}</Text>
      <View style={styles.linha}>
        <Ionicons name={status.icone} size={20} color={status.cor} />
        <Text style={[styles.status, { color: status.cor }]}>{status.texto}</Text>
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  rotulo: { color: Colors.primaryLight, fontWeight: "700", letterSpacing: 1.5, fontSize: 12, marginBottom: 8 },
  vicio: { color: Colors.text, fontSize: 18, fontWeight: "600", marginBottom: 10 },
  linha: { flexDirection: "row", alignItems: "center", gap: 8 },
  status: { fontSize: 15, flexShrink: 1 },
});
