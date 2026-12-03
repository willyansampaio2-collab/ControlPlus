import { router } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth, useSessao } from "../../src/context/AuthContext";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";
import { formatarData } from "../../src/utils/datas";

export default function Profile() {
  const { sair } = useAuth();
  const { usuario } = useSessao();

  function encerrar() {
    sair();
    router.replace("/");
  }

  return (
    <SafeAreaView style={Global.tela}>
      <Text style={[Global.titulo, { marginTop: 20 }]}>Perfil</Text>

      <View style={styles.card}>
        <Linha rotulo="Nome" valor={usuario.nome} />
        <Linha rotulo="E-mail" valor={usuario.email} />
        <Linha rotulo="Meta" valor={`${usuario.metaDias} dias`} />
        <Linha rotulo="Começou em" valor={formatarData(usuario.dataInicio)} />
      </View>

      <TouchableOpacity style={Global.botaoSecundario} onPress={encerrar}>
        <Text style={Global.textoBotao}>Sair</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    padding: 20,
    marginTop: 20,
  },
  linha: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rotulo: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  valor: {
    color: Colors.text,
    fontSize: 17,
    marginTop: 2,
  },
});
