import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProgressCard from "../../src/components/ProgressCard";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";

export default function Home() {
  const { token, usuario } = useSessao();
  const { dados: resumo, erro, carregando } = useCarregar(() => progressos.resumo(token, usuario.id));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
      <Image
        source={require("../../assets/images/logo.png")}
        style={styles.logo}
      />

      <Text style={styles.subtitle}>Continue firme hoje, {usuario.nome.split(" ")[0]},</Text>

      <Text style={styles.highlight}>você no controle.</Text>

      {carregando && !resumo ? (
        <ActivityIndicator color={Colors.primaryLight} style={{ marginTop: 60 }} />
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

      <Text style={styles.quote}>Pequenas escolhas diárias</Text>

      <Text style={styles.quote}>transformam destinos.</Text>

      <TouchableOpacity style={styles.button} onPress={() => router.push("/registrar")}>
        <View style={styles.plusCircle}>
          <Ionicons name="add" size={26} color="#FFF" />
        </View>

        <Text style={styles.buttonText}>Registrar Progresso</Text>

        <Ionicons name="chevron-forward" size={24} color="#FFF" />
      </TouchableOpacity>

      <View style={styles.focusCard}>
        <Text style={styles.focusTitle}>FOCO DE HOJE</Text>

        <Text style={styles.focusText}>Escolhas melhores,</Text>

        <Text style={styles.focusText}>mente mais forte.</Text>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
  },

  logo: {
    width: 50,
    height: 50,
    alignSelf: "center",
    marginTop: 10,
    marginBottom: 0,
  },

  subtitle: {
    color: Colors.textSecondary,
    textAlign: "center",
    fontSize: 24,
    marginTop: 10,
  },

  highlight: {
    color: Colors.primary,
    fontSize: 34,
    textAlign: "center",
    fontWeight: "bold",
    marginBottom: 0,
  },





  quote: {
    color: Colors.textSecondary,
    textAlign: "center",
    fontSize: 18,
    marginTop: 13,
  },

  buttonText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 18,
  },

  focusCard: {
    marginTop: 25,
    backgroundColor: "#12061F",
    borderRadius: 25,
    padding: 25,

    shadowColor: "#7C3AED",
    shadowOpacity: 0.4,
    shadowRadius: 15,

    elevation: 8,
  },

  focusTitle: {
    color: Colors.primary,
    marginBottom: 15,
    fontWeight: "600",
  },

  focusText: {
    color: Colors.text,
    fontSize: 18,
  },
  plusCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },

  button: {
    backgroundColor: "#8B5CF6",

    marginTop: 40,

    paddingVertical: 20,
    paddingHorizontal: 24,

    borderRadius: 25,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",

    shadowColor: "#A855F7",
    shadowOpacity: 0.8,
    shadowRadius: 20,

    elevation: 15,
  },
});
