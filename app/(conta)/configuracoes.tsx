import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { StyleSheet, Text } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Interruptor from "../../src/components/Interruptor";
import ItemMenu from "../../src/components/ItemMenu";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { useAuth } from "../../src/context/AuthContext";
import { desligarLembrete, lembreteAtivo, ligarLembrete } from "../../src/services/lembretes";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";

export default function Configuracoes() {
  const { sair } = useAuth();
  const [lembrete, setLembrete] = useState(false);
  const [aviso, setAviso] = useState("");

  useFocusEffect(
    useCallback(() => {
      lembreteAtivo().then(setLembrete);
    }, []),
  );

  async function alternarLembrete(ligar: boolean) {
    setAviso("");
    if (!ligar) {
      await desligarLembrete();
      setLembrete(false);
      return;
    }
    if (await ligarLembrete()) {
      setLembrete(true);
      router.push("/notificacoes");
    } else {
      setAviso("Permissão de notificações negada. Libere nas configurações do aparelho ou do navegador.");
    }
  }

  function encerrar() {
    sair();
    router.replace("/login");
  }

  return (
    <Tela>
      <CabecalhoTela titulo="Configurações" voltar />

      <Text style={styles.grupo}>Conta</Text>
      <ItemMenu icone="account-outline" titulo="Editar Perfil" onPress={() => router.push("/editar-perfil")} />
      <ItemMenu icone="lock-outline" titulo="Alterar Senha" onPress={() => router.push("/alterar-senha")} />
      <ItemMenu
        icone="bell-outline"
        titulo="Notificações"
        direita={<Interruptor ligado={lembrete} onChange={alternarLembrete} rotulo="Lembrete diário" />}
      />
      {aviso !== "" && <Text style={styles.aviso}>{aviso}</Text>}

      <Text style={styles.grupo}>Aplicativo</Text>
      {/* O ControlPlus foi desenhado só no tema escuro: o interruptor fica fixo em "ligado". */}
      <ItemMenu
        icone="weather-night"
        titulo="Modo Escuro"
        direita={<Interruptor ligado onChange={() => setAviso("O ControlPlus usa sempre o tema escuro.")} rotulo="Modo escuro" />}
      />
      <ItemMenu icone="translate" titulo="Idioma" valor="Português" />
      <ItemMenu icone="information-outline" titulo="Sobre o ControlPlus" onPress={() => router.push("/sobre")} />

      <PrimaryButton titulo="Sair da Conta" variante="perigo" icone="logout" onPress={encerrar} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  grupo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16, marginTop: 10, marginBottom: 10 },
  aviso: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginBottom: 8 },
});
