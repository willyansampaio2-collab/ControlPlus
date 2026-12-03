import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
import { useVicioAtivo } from "../context/VicioAtivoContext";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import type { Acompanhamento } from "../types/api";
import Icone from "./Icone";
import { ICONES } from "./VicioSelector";

// Pílulas no topo da tela inicial: troca o vício mostrado e leva a "Meus vícios" no "+".
export default function SeletorVicios({ vicios, ativoId }: { vicios: Acompanhamento[]; ativoId: number | null }) {
  const { escolher } = useVicioAtivo();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.linha} style={styles.rolagem}>
      {vicios.map((v) => {
        const ativo = v.id === ativoId;
        return (
          <TouchableOpacity
            key={v.id}
            style={[styles.pilula, ativo && styles.ativa]}
            onPress={() => escolher(v.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            accessibilityLabel={`${v.nome}, ${v.resumo.sequenciaAtual} dias seguidos`}
          >
            <Icone nome={ICONES[v.vicio] ?? "circle-outline"} tamanho={16} cor={ativo ? Colors.text : Colors.primaryLight} />
            <Text style={[styles.texto, ativo && styles.textoAtivo]}>{v.nome}</Text>
            <Text style={styles.fogo}>🔥{v.resumo.sequenciaAtual}</Text>
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity style={styles.pilula} onPress={() => router.push("/vicios")} accessibilityLabel="Gerenciar vícios">
        <Icone nome="plus" tamanho={16} cor={Colors.accent} />
        <Text style={[styles.texto, { color: Colors.accent }]}>{vicios.length > 1 ? "Gerenciar" : "Adicionar vício"}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rolagem: { marginBottom: 12, flexGrow: 0 },
  linha: { gap: 8, paddingRight: 8 },
  pilula: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "rgba(22, 16, 70, 0.75)",
  },
  ativa: { backgroundColor: Colors.primary, borderColor: Colors.primaryLight, boxShadow: "0 0 14px rgba(168, 85, 247, 0.6)" },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.media, fontSize: 13 },
  textoAtivo: { color: Colors.text },
  fogo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 12 },
});
