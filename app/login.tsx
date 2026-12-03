import { router } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity } from "react-native";
import Header from "../src/components/Header";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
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
    <Tela centralizado>
      <Header logo titulo="Entrar" subtitulo="Que bom ter você de volta." />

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
        onSubmitEditing={enviar}
      />

      <PrimaryButton titulo="Entrar" onPress={enviar} carregando={enviando} />

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.push("/register")}>
        <Text style={Global.link}>Não possui conta? Cadastre-se</Text>
      </TouchableOpacity>
    </Tela>
  );
}
