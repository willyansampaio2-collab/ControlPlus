import { router } from "expo-router";
import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import Icone, { NomeIcone } from "./Icone";

type Props = {
  titulo: string;
  voltar?: boolean; // seta "<" à esquerda, título centralizado
  icone?: NomeIcone; // ícone antes do título (Histórico, Estatísticas)
  direita?: ReactNode; // ação à direita (ex.: "+", engrenagem)
};

// Topo das telas internas, nos dois formatos do modelo:
// "‹  Título centralizado  +" ou "▮ Título à esquerda   ⚙".
export default function CabecalhoTela({ titulo, voltar = false, icone, direita }: Props) {
  return (
    <View style={styles.linha}>
      {voltar && (
        <TouchableOpacity
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}
          hitSlop={12}
          accessibilityLabel="Voltar"
          style={styles.lado}
        >
          <Icone nome="chevron-left" tamanho={30} cor={Colors.text} />
        </TouchableOpacity>
      )}
      <View style={[styles.meio, voltar && styles.centralizado]}>
        {icone && <Icone nome={icone} tamanho={24} cor={Colors.primaryLight} />}
        <Text style={styles.titulo}>{titulo}</Text>
      </View>
      <View style={[styles.lado, styles.ladoDireito]}>{direita}</View>
    </View>
  );
}

// Botão redondo de ícone usado nos cabeçalhos.
export function BotaoIcone(props: { icone: NomeIcone; onPress: () => void; rotulo: string; ponto?: boolean }) {
  return (
    <TouchableOpacity onPress={props.onPress} hitSlop={12} accessibilityLabel={props.rotulo}>
      <Icone nome={props.icone} tamanho={26} cor={Colors.text} />
      {props.ponto && <View style={styles.ponto} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: "row", alignItems: "center", minHeight: 52, marginBottom: 14 },
  lado: { minWidth: 36 },
  ladoDireito: { alignItems: "flex-end" },
  meio: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  centralizado: { justifyContent: "center" },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 21 },
  ponto: {
    position: "absolute",
    top: 0,
    right: 1,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: Colors.error,
    borderWidth: 1.5,
    borderColor: Colors.background,
  },
});
