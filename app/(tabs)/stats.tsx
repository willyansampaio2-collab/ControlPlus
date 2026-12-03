import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";

// Números calculados pela API em GET /usuarios/{id}/progressos/resumo.
export default function Stats() {
  const { token, usuario } = useSessao();
  const { dados, erro, carregando } = useCarregar(() => progressos.resumo(token, usuario.id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <ScrollView style={styles.container}>
        <Text style={styles.titulo}>📊 Estatísticas</Text>

        {carregando && !dados && <ActivityIndicator color={Colors.primaryLight} />}
        {erro && <Text style={Global.erro}>{erro}</Text>}

        {dados && (
          <>
            <Text style={styles.secao}>🔥 Sequências</Text>
            <View style={styles.linha}>
              <Card rotulo="Sequência Atual" valor={dados.sequenciaAtual} unidade="dias" destaque />
              <Card rotulo="Melhor Sequência" valor={dados.melhorSequencia} unidade="dias" />
            </View>

            <Text style={styles.secao}>🎯 Meta</Text>
            <View style={styles.linha}>
              <Card rotulo="Dias Cumpridos" valor={dados.diasCumpridos} unidade={`de ${dados.metaDias}`} />
              <Card rotulo="Progresso da Meta" valor={`${Math.round(dados.percentualMeta)}%`} unidade={dados.metaAtingida ? "meta atingida!" : ""} />
            </View>

            <Text style={styles.secao}>📈 Registros</Text>
            <View style={styles.linha}>
              <Card rotulo="Dias Registrados" valor={dados.totalRegistros} unidade="dias" />
              <Card rotulo="Recaídas" valor={dados.totalRegistros - dados.diasCumpridos} unidade="dias" />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Card(props: { rotulo: string; valor: number | string; unidade?: string; destaque?: boolean }) {
  return (
    <View style={[styles.card, props.destaque && styles.destaque]}>
      <Text style={styles.cardLabel}>{props.rotulo}</Text>
      <Text style={styles.cardValor}>{props.valor}</Text>
      {props.unidade ? <Text style={styles.cardUnidade}>{props.unidade}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    marginVertical: 20,
    color: Colors.primary,
    textAlign: "center",
  },
  secao: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.textSecondary,
    marginBottom: 10,
    marginTop: 8,
  },
  linha: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
  },
  destaque: {
    backgroundColor: Colors.primary,
  },
  cardLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 6,
    textAlign: "center",
  },
  cardValor: {
    fontSize: 32,
    fontWeight: "bold",
    color: Colors.text,
  },
  cardUnidade: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
