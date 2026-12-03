import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";
import { formatarData } from "../../src/utils/datas";

export default function History() {
  const { token, usuario } = useSessao();
  const { dados: registros, erro, carregando } = useCarregar(() => progressos.listar(token, usuario.id));

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Histórico</Text>

      <Text style={styles.subtitle}>Acompanhe sua jornada</Text>

      {carregando && !registros && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}

      <FlatList
        data={registros ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          !carregando && !erro ? (
            <Text style={styles.vazio}>Nenhum registro ainda. Registre seu primeiro dia na tela inicial.</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.metaCumprida ? "✅ Dia sem recaída" : "⚠️ Recaída registrada"}
            </Text>

            {item.observacoes ? <Text style={styles.cardObs}>{item.observacoes}</Text> : null}

            <Text style={styles.cardDate}>{formatarData(item.data)}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
  },

  title: {
    color: Colors.primary,
    fontSize: 34,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 20,
  },

  subtitle: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 30,
    fontSize: 18,
  },

  vazio: {
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 20,
  },

  card: {
    backgroundColor: Colors.card,
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
  },

  cardTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: "600",
  },

  cardObs: {
    color: Colors.textSecondary,
    marginTop: 6,
    fontSize: 15,
  },

  cardDate: {
    color: Colors.primary,
    marginTop: 8,
    fontSize: 14,
  },
});
