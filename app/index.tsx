import { Redirect, router } from "expo-router";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { Global } from "../src/styles/global";

// Tela de boas-vindas. Com sessão ativa, vai direto para a Home.
export default function Inicio() {
  const { sessao } = useAuth();
  if (sessao) return <Redirect href="/home" />;

  return (
    <View style={[Global.tela, Global.centro]}>
      <Image source={require("../assets/images/logo.png")} style={styles.logo} />

      <Text style={Global.titulo}>Control+</Text>

      <Text style={Global.subtitulo}>Você no controle dos seus hábitos.</Text>

      <TouchableOpacity style={Global.botao} onPress={() => router.push("/login")}>
        <Text style={Global.textoBotao}>Entrar</Text>
      </TouchableOpacity>

      <TouchableOpacity style={Global.botaoSecundario} onPress={() => router.push("/register")}>
        <Text style={Global.textoBotao}>Criar Conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 90,
    height: 90,
    alignSelf: "center",
    marginBottom: 16,
  },
});
