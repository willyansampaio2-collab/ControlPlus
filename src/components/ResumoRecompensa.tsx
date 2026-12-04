import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import type { ConquistaApi } from "../types/api";
import type { Nivel } from "../utils/gamificacao";
import BarraProgresso from "./BarraProgresso";

export type Recompensa = {
  xp: number; // XP ganho com este registro (dia + conquistas)
  conquistas: ConquistaApi[];
  nivel: Nivel; // nível depois do registro
  subiuDeNivel: boolean;
  cumpriu: boolean; // dia sem recaída?
};

// Resumo da recompensa de um registro: XP ganho, conquistas novas e o nível.
// Antes era o ModalRecompensa; agora é o conteúdo exibido dentro do
// ProgressMascotModal, logo abaixo da reação do Companheiro ControlPlus.
export default function ResumoRecompensa({ recompensa }: { recompensa: Recompensa }) {
  const { nivel } = recompensa;
  return (
    <View>
      <Text style={styles.xp}>+{recompensa.xp} XP</Text>

      {recompensa.conquistas.map((c) => (
        <View key={c.codigo} style={styles.conquista}>
          <Text style={styles.trofeu}>🏆</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.nomeConquista}>{c.titulo}</Text>
            <Text style={styles.descricao}>{c.descricao}</Text>
          </View>
          <Text style={styles.xpConquista}>+{c.xp}</Text>
        </View>
      ))}

      <View style={styles.nivel}>
        <Text style={styles.nomeNivel}>
          {nivel.emoji} Nível {nivel.numero} · {nivel.titulo}
          {recompensa.subiuDeNivel ? "  🆙" : ""}
        </Text>
        <BarraProgresso percentual={nivel.percentual} />
        <Text style={styles.descricao}>
          {nivel.xpParaProximo ? `${nivel.xpNoNivel}/${nivel.xpParaProximo} XP para o próximo nível` : "Nível máximo!"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  xp: {
    color: Colors.accent,
    fontFamily: Fontes.negrito,
    fontSize: 28,
    textAlign: "center",
    marginVertical: 8,
    textShadowColor: "rgba(34, 211, 238, 0.8)",
    textShadowRadius: 14,
  },
  conquista: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(250, 204, 21, 0.08)",
    borderColor: "rgba(250, 204, 21, 0.4)",
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    marginBottom: 8,
  },
  trofeu: { fontSize: 26 },
  nomeConquista: { color: Colors.amarelo, fontFamily: Fontes.semi, fontSize: 14 },
  descricao: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 4 },
  xpConquista: { color: Colors.amarelo, fontFamily: Fontes.semi, fontSize: 13 },
  nivel: { marginTop: 8, gap: 6 },
  nomeNivel: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
});
