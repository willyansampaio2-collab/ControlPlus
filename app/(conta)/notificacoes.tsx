import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Icone from "../../src/components/Icone";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { HORA_LEMBRETE, lembreteAtivo, ligarLembrete } from "../../src/services/lembretes";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";

export default function Notificacoes() {
  const [ativo, setAtivo] = useState<boolean | null>(null);
  const [aviso, setAviso] = useState("");

  useFocusEffect(
    useCallback(() => {
      lembreteAtivo().then(setAtivo);
    }, []),
  );

  async function ativar() {
    if (await ligarLembrete()) setAtivo(true);
    else setAviso("Permissão negada. Libere as notificações nas configurações do aparelho ou do navegador.");
  }

  const voltar = () => (router.canGoBack() ? router.back() : router.replace("/home"));

  return (
    <Tela rolar={false}>
      <CabecalhoTela titulo="Notificações" voltar />
      <View style={styles.centro}>
        <View style={styles.sino}>
          <Icone nome={ativo ? "bell-outline" : "bell-off-outline"} tamanho={120} cor={Colors.magenta} />
          {ativo && (
            <View style={styles.selo}>
              <Icone nome="check" tamanho={28} cor={Colors.text} />
            </View>
          )}
        </View>
        <Text style={styles.titulo}>{ativo ? "Notificações Ativadas!" : "Notificações desativadas"}</Text>
        <Text style={styles.texto}>
          {ativo
            ? Platform.OS === "web"
              ? "Você receberá novidades do ControlPlus. O lembrete diário funciona no app instalado no celular."
              : `Você receberá um lembrete todos os dias às ${HORA_LEMBRETE}h para registrar seu progresso.`
            : "Ative para receber um lembrete diário de registrar o seu dia."}
        </Text>
        {aviso !== "" && <Text style={styles.aviso}>{aviso}</Text>}
      </View>
      {ativo === false && <PrimaryButton titulo="Ativar notificações" icone="bell-ring-outline" onPress={ativar} />}
      <PrimaryButton titulo="Voltar" variante={ativo === false ? "contorno" : "primario"} onPress={voltar} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 10 },
  sino: { marginBottom: 24, boxShadow: "0 0 60px rgba(224, 64, 251, 0.35)", borderRadius: 80 },
  selo: {
    position: "absolute",
    right: 4,
    bottom: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.azul,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 18px rgba(59, 130, 246, 0.8)",
  },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 21, textAlign: "center" },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 15, textAlign: "center", marginTop: 10, lineHeight: 22 },
  aviso: { color: Colors.error, fontFamily: Fontes.normal, fontSize: 13, textAlign: "center", marginTop: 12 },
});
