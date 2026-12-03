import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, Text } from "react-native";
import FocusCard from "../../src/components/FocusCard";
import Header from "../../src/components/Header";
import MotivationCard from "../../src/components/MotivationCard";
import PrimaryButton from "../../src/components/PrimaryButton";
import ProgressCard from "../../src/components/ProgressCard";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";
import { hojeIso } from "../../src/utils/datas";

export default function Home() {
  const { token, usuario } = useSessao();
  // Resumo e lista em paralelo: a lista diz se o dia de hoje já foi registrado.
  const { dados, erro, carregando } = useCarregar(() =>
    Promise.all([progressos.resumo(token, usuario.id), progressos.listar(token, usuario.id)]),
  );
  const [resumo, registros] = dados ?? [null, []];
  const registroDeHoje = registros.find((r) => r.data === hojeIso());

  return (
    <Tela>
      <Header logo titulo={`Olá, ${usuario.nome.split(" ")[0]}`} subtitulo="Continue firme hoje. Você no controle." />

      {carregando && !dados ? (
        <ActivityIndicator color={Colors.primaryLight} style={{ marginVertical: 80 }} />
      ) : (
        // O anel mostra o avanço da meta; o número é a sequência atual de dias.
        <ProgressCard
          valor={resumo?.sequenciaAtual ?? 0}
          progresso={(resumo?.percentualMeta ?? 0) / 100}
          rotulo="DIAS SEGUIDOS"
          rodape={`${resumo?.diasCumpridos ?? 0} de ${resumo?.metaDias ?? usuario.metaDias} dias da meta`}
        />
      )}

      {erro && <Text style={Global.erro}>{erro}</Text>}

      <PrimaryButton
        titulo={registroDeHoje ? "Dia de hoje registrado" : "Registrar progresso"}
        icone={registroDeHoje ? "checkmark-circle" : "add-circle"}
        onPress={() => router.push("/registrar")}
      />

      <Text style={styles.espaco} />
      <FocusCard vicioNome={usuario.vicioNome} hoje={registroDeHoje ? registroDeHoje.metaCumprida : null} />
      <MotivationCard />
    </Tela>
  );
}

const styles = StyleSheet.create({
  espaco: { height: 10 },
});
