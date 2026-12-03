import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Campo from "../src/components/Campo";
import Logo from "../src/components/Logo";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
import { useAuth } from "../src/context/AuthContext";
import { Colors } from "../src/styles/colors";
import { Fontes } from "../src/styles/fontes";
import { Global } from "../src/styles/global";
import { validarLogin } from "../src/utils/validacao";

export default function LoginScreen() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [aviso, setAviso] = useState("");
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
      <View style={styles.topo}>
        <Logo tamanho={96} />
        <Text style={styles.titulo}>Bem-vindo de volta! 👋</Text>
        <Text style={Global.subtitulo}>Faça login para continuar</Text>
      </View>

      <Campo
        icone="account-outline"
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Campo icone="lock-outline" senha placeholder="Senha" value={senha} onChangeText={setSenha} onSubmitEditing={enviar} />

      <PrimaryButton titulo="Entrar" seta onPress={enviar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      {/* Recuperação por e-mail exigiria um serviço de envio que o projeto ainda não tem. */}
      <TouchableOpacity
        onPress={() => setAviso("A recuperação de senha ainda não está disponível. Se já estiver logado, troque a senha em Configurações.")}
      >
        <Text style={styles.esqueceu}>Esqueceu sua senha?</Text>
      </TouchableOpacity>
      {aviso !== "" && <Text style={styles.aviso}>{aviso}</Text>}

      <View style={styles.ou}>
        <View style={styles.traco} />
        <Text style={styles.textoOu}>ou</Text>
        <View style={styles.traco} />
      </View>

      <PrimaryButton titulo="Criar uma conta" variante="contorno" onPress={() => router.push("/register")} />
      <Text style={styles.rodape}>ControlPlus • Sua evolução, sempre.</Text>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: "center", marginBottom: 26 },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 20, marginTop: 18, marginBottom: 2 },
  esqueceu: { color: Colors.accent, fontFamily: Fontes.media, fontSize: 13, textAlign: "center", marginTop: 18 },
  aviso: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, textAlign: "center", marginTop: 8 },
  ou: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 18, marginBottom: 6 },
  traco: { flex: 1, height: 1, backgroundColor: Colors.border },
  textoOu: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
  rodape: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, textAlign: "center", marginTop: 26 },
});
