import { ReactNode } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import Icone, { NomeIcone } from "./Icone";

type Props = {
  icone: NomeIcone;
  titulo: string;
  onPress?: () => void;
  valor?: string; // texto à direita (ex.: "Português")
  direita?: ReactNode; // controle à direita no lugar da seta (ex.: interruptor)
};

// Linha de menu do Perfil e das Configurações: ícone, texto e "›".
export default function ItemMenu({ icone, titulo, onPress, valor, direita }: Props) {
  const conteudo = (
    <>
      <Icone nome={icone} tamanho={22} cor={Colors.text} />
      <Text style={styles.titulo}>{titulo}</Text>
      {valor && <Text style={styles.valor}>{valor}</Text>}
      {direita ?? <Icone nome="chevron-right" tamanho={22} cor={Colors.textSecondary} />}
    </>
  );
  if (!onPress) return <View style={styles.item}>{conteudo}</View>;
  return (
    <TouchableOpacity style={styles.item} onPress={onPress} accessibilityRole="button" activeOpacity={0.75}>
      {conteudo}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: "rgba(22, 16, 70, 0.8)",
    borderWidth: 1,
    borderColor: "rgba(92, 80, 200, 0.22)",
  },
  titulo: { flex: 1, color: Colors.text, fontFamily: Fontes.normal, fontSize: 15 },
  valor: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 14 },
});
