import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import Cartao from "../../src/components/Cartao";
import Header from "../../src/components/Header";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { useAuth, useSessao } from "../../src/context/AuthContext";
import { Colors } from "../../src/styles/colors";
import { formatarData } from "../../src/utils/datas";

export default function Profile() {
  const { sair } = useAuth();
  const { usuario } = useSessao();

  function encerrar() {
    sair();
    router.replace("/");
  }

  return (
    <Tela>
      <Header titulo="Perfil" />

      <View style={styles.avatar}>
        <Text style={styles.inicial}>{usuario.nome.trim().charAt(0).toUpperCase()}</Text>
      </View>

      <Cartao>
        <Linha rotulo="Nome" valor={usuario.nome} />
        <Linha rotulo="E-mail" valor={usuario.email} />
        <Linha rotulo="Vício acompanhado" valor={usuario.vicioNome ?? "Não definido"} />
        <Linha rotulo="Meta" valor={`${usuario.metaDias} dias`} />
        <Linha rotulo="Começou em" valor={formatarData(usuario.dataInicio)} ultima />
      </Cartao>

      <PrimaryButton titulo="Editar perfil" icone="create-outline" onPress={() => router.push("/editar-perfil")} />
      <PrimaryButton titulo="Sair" icone="log-out-outline" variante="contorno" onPress={encerrar} />
    </Tela>
  );
}

function Linha({ rotulo, valor, ultima = false }: { rotulo: string; valor: string; ultima?: boolean }) {
  return (
    <View style={[styles.linha, ultima && { borderBottomWidth: 0 }]}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.primary,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    borderWidth: 2,
    borderColor: Colors.primaryLight,
  },
  inicial: { color: Colors.text, fontSize: 36, fontWeight: "700" },
  linha: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: Colors.border },
  rotulo: { color: Colors.textSecondary, fontSize: 13 },
  valor: { color: Colors.text, fontSize: 17, marginTop: 2 },
});
