import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Icone, { NomeIcone } from "../../src/components/Icone";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { ApiError } from "../../src/services/api";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { formatarData, hojeIso } from "../../src/utils/datas";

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
    <Tela>
      <CabecalhoTela titulo="Como foi hoje?" voltar />
      <Text style={styles.data}>{formatarData(hoje)}</Text>

      <View style={styles.opcoes}>
        <Opcao icone="arm-flex" texto="Consegui" cor={Colors.success} ativa={metaCumprida === true} onPress={() => setMetaCumprida(true)} />
        <Opcao icone="emoticon-sad-outline" texto="Recaída" cor={Colors.error} ativa={metaCumprida === false} onPress={() => setMetaCumprida(false)} />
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

      <PrimaryButton titulo="Salvar" seta onPress={salvar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}
    </Tela>
  );
}

type PropsOpcao = { icone: NomeIcone; texto: string; cor: string; ativa: boolean; onPress: () => void };

function Opcao({ icone, texto, cor, ativa, onPress }: PropsOpcao) {
  return (
    <TouchableOpacity
      style={[styles.opcao, ativa && { borderColor: cor, boxShadow: `0 0 18px ${cor}88` }]}
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: ativa }}
    >
      <Icone nome={icone} tamanho={38} cor={ativa ? cor : Colors.textSecondary} />
      <Text style={[styles.textoOpcao, ativa && { color: Colors.text }]}>{texto}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  data: { color: Colors.textSecondary, fontFamily: Fontes.normal, textAlign: "center", marginTop: -8, marginBottom: 20 },
  opcoes: { flexDirection: "row", gap: 12, marginBottom: 16 },
  opcao: {
    flex: 1,
    gap: 8,
    backgroundColor: "rgba(22, 16, 70, 0.8)",
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingVertical: 24,
    alignItems: "center",
  },
  textoOpcao: { color: Colors.textSecondary, fontFamily: Fontes.semi, fontSize: 16 },
  observacoes: { minHeight: 100, textAlignVertical: "top", backgroundColor: "rgba(22, 16, 70, 0.75)" },
});
