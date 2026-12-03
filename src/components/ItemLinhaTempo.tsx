import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import type { Evento } from "../utils/gamificacao";
import Icone, { NomeIcone } from "./Icone";

const VISUAL: Record<Evento["tipo"], { icone: NomeIcone; cor: string }> = {
  meta: { icone: "check-circle", cor: Colors.success },
  progresso: { icone: "chart-bar", cor: Colors.azul },
  conquista: { icone: "trophy", cor: Colors.amarelo },
  recaida: { icone: "alert-circle-outline", cor: Colors.error },
};

// Linha do Histórico: ícone colorido, título, quando aconteceu e os pontos ganhos.
export default function ItemLinhaTempo({ evento, quando }: { evento: Evento; quando: string }) {
  const visual = VISUAL[evento.tipo];
  return (
    <View style={styles.item}>
      <Icone nome={visual.icone} tamanho={30} cor={visual.cor} />
      <View style={styles.textos}>
        <Text style={styles.titulo}>
          {evento.titulo}
          {evento.emoji ? `  ${evento.emoji}` : ""}
        </Text>
        <Text style={styles.detalhe} numberOfLines={1}>
          {evento.detalhe ? `${quando} · ${evento.detalhe}` : quando}
        </Text>
      </View>
      <Text style={styles.pontos}>+{evento.pontos} XP</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(92, 80, 200, 0.2)",
  },
  textos: { flex: 1 },
  titulo: { color: Colors.text, fontFamily: Fontes.media, fontSize: 15 },
  detalhe: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 2 },
  pontos: { color: Colors.success, fontFamily: Fontes.semi, fontSize: 13 },
});
