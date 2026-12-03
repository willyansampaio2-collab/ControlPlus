import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors, Degrades } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import Icone, { NomeIcone } from "./Icone";

type Props = {
  titulo: string;
  onPress: () => void;
  carregando?: boolean;
  variante?: "primario" | "contorno" | "perigo";
  icone?: NomeIcone; // à esquerda do texto
  seta?: boolean; // seta "→" depois do texto, como no modelo
};

// Botões do modelo: degradê roxo→ciano, contorno roxo ou "perigo" (Sair da Conta).
export default function PrimaryButton(props: Props) {
  const { titulo, onPress, carregando = false, variante = "primario", icone, seta = false } = props;
  const cor = variante === "perigo" ? Colors.error : Colors.text;

  const conteudo = carregando ? (
    <ActivityIndicator color={Colors.text} />
  ) : (
    <View style={styles.linha}>
      {icone && <Icone nome={icone} tamanho={20} cor={cor} />}
      <Text style={[styles.texto, { color: cor }]}>{titulo}</Text>
      {seta && <Icone nome="arrow-right" tamanho={20} cor={cor} />}
    </View>
  );

  return (
    <TouchableOpacity onPress={onPress} disabled={carregando} activeOpacity={0.85} style={styles.toque}>
      {variante === "primario" ? (
        <LinearGradient colors={Degrades.botao} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.botao, styles.brilho]}>
          {conteudo}
        </LinearGradient>
      ) : (
        <View style={[styles.botao, variante === "contorno" ? styles.contorno : styles.perigo]}>{conteudo}</View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toque: { marginTop: 10 },
  botao: { minHeight: 54, borderRadius: 16, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  brilho: { boxShadow: "0 0 22px rgba(124, 58, 237, 0.55)" },
  contorno: { borderWidth: 1.5, borderColor: Colors.primary, backgroundColor: "rgba(10, 6, 35, 0.6)" },
  perigo: { backgroundColor: "rgba(244, 63, 94, 0.12)", borderWidth: 1, borderColor: "rgba(244, 63, 94, 0.35)" },
  linha: { flexDirection: "row", alignItems: "center", gap: 8 },
  texto: { fontFamily: Fontes.semi, fontSize: 16 },
});
