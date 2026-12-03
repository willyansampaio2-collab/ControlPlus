import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { Colors } from "../src/styles/colors";
import { Global } from "../src/styles/global";
import { validarLogin } from "../src/utils/validacao";

export default function LoginScreen() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    const erro = validarLogin(email, senha);
    if (erro) {
      setMensagem(erro);
      return;
    }

    setEnviando(true);
    setMensagem("");
    try {
      await entrar(email, senha);
      router.replace("/home");
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={[Global.tela, Global.centro]}>
      <Text style={Global.titulo}>Login</Text>

      <Text style={Global.subtitulo}>Que bom ter você de volta.</Text>

      <TextInput
        style={Global.input}
        placeholder="Digite seu e-mail"
        placeholderTextColor={Colors.textSecondary}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={Global.input}
        placeholder="Digite sua senha"
        placeholderTextColor={Colors.textSecondary}
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TouchableOpacity style={Global.botao} onPress={enviar} disabled={enviando}>
        {enviando ? <ActivityIndicator color={Colors.text} /> : <Text style={Global.textoBotao}>Entrar</Text>}
      </TouchableOpacity>

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.push("/register")}>
        <Text style={Global.link}>Não possui conta? Cadastre-se</Text>
      </TouchableOpacity>
    </View>
  );
}
