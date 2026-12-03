import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import Icone, { NomeIcone } from "./Icone";

// Abas visíveis, na ordem do modelo. "stats" não tem aba própria: abre a partir
// da Home e acende a aba "Metas", como no modelo.
const ABAS: { rota: string; titulo: string; icone: NomeIcone; iconeAtivo: NomeIcone }[] = [
  { rota: "home", titulo: "Início", icone: "home-outline", iconeAtivo: "home" },
  { rota: "history", titulo: "Histórico", icone: "chart-bar", iconeAtivo: "chart-bar" },
  { rota: "metas", titulo: "Metas", icone: "bullseye", iconeAtivo: "bullseye-arrow" },
  { rota: "profile", titulo: "Perfil", icone: "account-outline", iconeAtivo: "account" },
];
const ABA_DE: Record<string, string> = { stats: "metas" };

export default function BarraAbas({ state, navigation }: BottomTabBarProps) {
  const { bottom } = useSafeAreaInsets();
  const atual = state.routes[state.index].name;
  const ativa = ABA_DE[atual] ?? atual;

  return (
    <View style={[styles.barra, { paddingBottom: Math.max(bottom, 8) }]}>
      <View style={styles.coluna}>
        {ABAS.map((aba) => {
          const selecionada = aba.rota === ativa;
          const cor = selecionada ? Colors.magenta : Colors.textSecondary;
          return (
            <TouchableOpacity
              key={aba.rota}
              style={styles.aba}
              onPress={() => navigation.navigate(aba.rota)}
              accessibilityRole="tab"
              accessibilityState={{ selected: selecionada }}
              accessibilityLabel={aba.titulo}
            >
              <View style={selecionada && styles.brilho}>
                <Icone nome={selecionada ? aba.iconeAtivo : aba.icone} tamanho={24} cor={cor} />
              </View>
              <Text style={[styles.titulo, { color: cor }, selecionada && styles.tituloAtivo]}>{aba.titulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  barra: {
    backgroundColor: "rgba(8, 5, 32, 0.97)",
    borderTopWidth: 1,
    borderTopColor: "rgba(92, 80, 200, 0.25)",
    paddingTop: 8,
  },
  coluna: { flexDirection: "row", width: "100%", maxWidth: 480, alignSelf: "center" },
  aba: { flex: 1, alignItems: "center", gap: 2, paddingVertical: 2 },
  brilho: { boxShadow: "0 0 18px rgba(224, 64, 251, 0.55)", borderRadius: 12 },
  titulo: { fontFamily: Fontes.normal, fontSize: 11 },
  tituloAtivo: { fontFamily: Fontes.semi },
});
