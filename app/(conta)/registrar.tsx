import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Icone, { NomeIcone } from "../../src/components/Icone";
import ModalRecompensa, { Recompensa } from "../../src/components/ModalRecompensa";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { useProgresso } from "../../src/hooks/useProgresso";
import { ApiError } from "../../src/services/api";
import { gatilhos, progressos } from "../../src/services/controlplus";
import type { Humor } from "../../src/types/api";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { formatarData, hojeIso } from "../../src/utils/datas";
import { calcularGamificacao, nivelDoXp, PONTOS } from "../../src/utils/gamificacao";
import { HUMORES } from "../../src/utils/humor";

// Registro do dia de hoje: "consegui" (meta cumprida) ou "tive uma recaída".
export default function Registrar() {
  const { token, usuario } = useSessao();
  const { gamificacao, ativo, vicios, todosRegistros } = useProgresso();
  const catalogoGatilhos = useCarregar(gatilhos.listar);
  const [metaCumprida, setMetaCumprida] = useState<boolean | null>(null);
  const [humor, setHumor] = useState<Humor | null>(null);
  const [gatilho, setGatilho] = useState<string | null>(null);
  const [recompensa, setRecompensa] = useState<Recompensa | null>(null);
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
      const salvo = await progressos.criar(token, usuario.id, {
        data: hoje,
        metaCumprida,
        observacoes: observacoes.trim() || undefined,
        humor: humor ?? undefined,
        acompanhamentoId: ativo?.id,
        gatilho: !metaCumprida && gatilho ? gatilho : undefined,
      });
      // XP ganho = diferença do cálculo com e sem o novo registro (o mesmo que a tela
      // inicial vai mostrar). As conquistas listadas são as que a API acabou de salvar.
      const antes = gamificacao?.pontos ?? 0;
      const depois = todosRegistros
        ? calcularGamificacao([...todosRegistros, salvo], usuario.metaDias).pontos
        : antes + (metaCumprida ? PONTOS.diaSemRecaida : PONTOS.recaidaRegistrada);
      setRecompensa({
        xp: depois - antes,
        conquistas: salvo.novasConquistas ?? [],
        nivel: nivelDoXp(depois),
        subiuDeNivel: nivelDoXp(depois).numero > nivelDoXp(antes).numero,
        cumpriu: metaCumprida,
      });
    } catch (e) {
      setMensagem(
        e instanceof ApiError && e.status === 409
          ? "Você já registrou o dia de hoje para este vício."
          : e instanceof Error ? e.message : "Não foi possível salvar.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <CabecalhoTela titulo="Como foi hoje?" voltar />
      <Text style={styles.data}>
        {formatarData(hoje)}
        {ativo && (vicios?.length ?? 0) > 1 ? ` · ${ativo.nome}` : ""}
      </Text>

      <View style={styles.opcoes}>
        <Opcao icone="arm-flex" texto="Consegui" cor={Colors.success} ativa={metaCumprida === true} onPress={() => setMetaCumprida(true)} />
        <Opcao icone="emoticon-sad-outline" texto="Recaída" cor={Colors.error} ativa={metaCumprida === false} onPress={() => setMetaCumprida(false)} />
      </View>

      <Text style={styles.pergunta}>Como você está se sentindo?</Text>
      <View style={styles.humores} accessibilityRole="radiogroup">
        {HUMORES.map((h) => {
          const ativo = humor === h.valor;
          return (
            <TouchableOpacity
              key={h.valor}
              style={[styles.humor, ativo && styles.humorAtivo]}
              onPress={() => setHumor(ativo ? null : h.valor)}
              accessibilityRole="radio"
              accessibilityLabel={h.rotulo}
              accessibilityState={{ checked: ativo }}
            >
              <Text style={[styles.emojiHumor, !ativo && humor !== null && styles.apagado]}>{h.emoji}</Text>
              <Text style={[styles.rotuloHumor, ativo && { color: Colors.text }]}>{h.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {metaCumprida === false && catalogoGatilhos.dados && (
        <>
          <Text style={styles.pergunta}>O que levou à recaída?</Text>
          <View style={styles.gatilhos}>
            {catalogoGatilhos.dados.map((g) => {
              const ativo = gatilho === g.codigo;
              return (
                <TouchableOpacity
                  key={g.codigo}
                  style={[styles.gatilho, ativo && styles.gatilhoAtivo]}
                  onPress={() => setGatilho(ativo ? null : g.codigo)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: ativo }}
                >
                  <Text style={[styles.textoGatilho, ativo && { color: Colors.text }]}>{g.nome}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      )}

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
      <ModalRecompensa recompensa={recompensa} onFechar={() => router.back()} />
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
  pergunta: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14, marginBottom: 10 },
  humores: { flexDirection: "row", gap: 6, marginBottom: 16 },
  humor: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "rgba(22, 16, 70, 0.6)",
  },
  humorAtivo: { borderColor: Colors.accent, boxShadow: "0 0 14px rgba(34, 211, 238, 0.55)", transform: [{ scale: 1.06 }] },
  emojiHumor: { fontSize: 26 },
  apagado: { opacity: 0.45 },
  rotuloHumor: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 10, marginTop: 2 },
  gatilhos: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  gatilho: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: "rgba(22, 16, 70, 0.6)",
  },
  gatilhoAtivo: { borderColor: Colors.error, backgroundColor: "rgba(244, 63, 94, 0.15)" },
  textoGatilho: { color: Colors.textSecondary, fontFamily: Fontes.media, fontSize: 13 },
  observacoes: { minHeight: 100, textAlignVertical: "top", backgroundColor: "rgba(22, 16, 70, 0.75)" },
});
