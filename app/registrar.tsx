import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useSessao } from "../src/context/AuthContext";
import { ApiError } from "../src/services/api";
import { progressos } from "../src/services/controlplus";
import { Colors } from "../src/styles/colors";
import { Global } from "../src/styles/global";
import { formatarData, hojeIso } from "../src/utils/datas";

// Registro do dia de hoje: "consegui" (meta cumprida) ou "tive uma recaída".
export default function Registrar() {
  const { token, usuario } = useSessao();
  const [metaCumprida, setMetaCumprida] = useState<boolean | null>(null);
  const [observacoes, setObservacoes] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);
  const hoje = hojeIso();

  async function salvar() {
    if (metaCumprida === null) {
      setMensagem("Escolha como foi o seu dia.");
      return;
    }
    setEnviando(true);
    setMensagem("");
    try {
      await progressos.criar(token, usuario.id, {
        data: hoje,
        metaCumprida,
        observacoes: observacoes.trim() || undefined,
      });
      router.back();
    } catch (e) {
      setMensagem(
        e instanceof ApiError && e.status === 409
          ? "Você já registrou o dia de hoje."
          : e instanceof Error ? e.message : "Não foi possível salvar.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={[Global.tela, Global.centro]}>
      <Text style={Global.titulo}>Como foi hoje?</Text>
      <Text style={Global.subtitulo}>{formatarData(hoje)}</Text>

      <View style={styles.opcoes}>
        <Opcao texto="💪 Consegui" ativa={metaCumprida === true} onPress={() => setMetaCumprida(true)} />
        <Opcao texto="😔 Recaída" ativa={metaCumprida === false} onPress={() => setMetaCumprida(false)} />
      </View>

      <TextInput
        style={[Global.input, styles.observacoes]}
        placeholder="Observações (opcional)"
        placeholderTextColor={Colors.textSecondary}
        value={observacoes}
        onChangeText={setObservacoes}
        maxLength={1000}
        multiline
      />

      <TouchableOpacity style={Global.botao} onPress={salvar} disabled={enviando}>
        {enviando ? <ActivityIndicator color={Colors.text} /> : <Text style={Global.textoBotao}>Salvar</Text>}
      </TouchableOpacity>

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={Global.link}>Cancelar</Text>
      </TouchableOpacity>
    </View>
  );
}

function Opcao({ texto, ativa, onPress }: { texto: string; ativa: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.opcao, ativa && styles.opcaoAtiva]} onPress={onPress}>
      <Text style={Global.textoBotao}>{texto}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  opcoes: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  opcao: {
    flex: 1,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: "center",
  },
  opcaoAtiva: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.backgroundSecondary,
  },
  observacoes: {
    minHeight: 90,
    textAlignVertical: "top",
  },
});
