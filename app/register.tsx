import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, ScrollView, Text, TextInput, TouchableOpacity } from "react-native";
import { useAuth } from "../src/context/AuthContext";
import { ApiError } from "../src/services/api";
import { Colors } from "../src/styles/colors";
import { Global } from "../src/styles/global";
import { validarCadastro } from "../src/utils/validacao";

export default function RegisterScreen() {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [metaDias, setMetaDias] = useState("30");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    const erro = validarCadastro({ nome, email, senha, confirmarSenha, metaDias });
    if (erro) {
      setMensagem(erro);
      return;
    }

    setEnviando(true);
    setMensagem("");
    try {
      await cadastrar({ nome: nome.trim(), email: email.trim(), senha, metaDias: Number(metaDias) });
      router.replace("/home");
    } catch (e) {
      // Erros de campo vindos da API (ex.: e-mail inválido) aparecem junto da mensagem.
      const campos = e instanceof ApiError ? Object.values(e.campos) : [];
      const texto = e instanceof Error ? e.message : "Não foi possível cadastrar.";
      setMensagem([texto, ...campos].join("\n"));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <ScrollView style={Global.tela} contentContainerStyle={{ paddingVertical: 40 }}>
      <Text style={Global.titulo}>Cadastro</Text>

      <Text style={Global.subtitulo}>Defina sua meta e comece hoje.</Text>

      <TextInput
        style={Global.input}
        placeholder="Digite seu nome"
        placeholderTextColor={Colors.textSecondary}
        value={nome}
        onChangeText={setNome}
      />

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

      <TextInput
        style={Global.input}
        placeholder="Confirme sua senha"
        placeholderTextColor={Colors.textSecondary}
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        secureTextEntry
      />

      <Text style={{ color: Colors.textSecondary, marginBottom: 6 }}>Meta (dias sem o hábito)</Text>
      <TextInput
        style={Global.input}
        placeholder="Ex.: 30"
        placeholderTextColor={Colors.textSecondary}
        value={metaDias}
        onChangeText={setMetaDias}
        keyboardType="number-pad"
      />

      <TouchableOpacity style={Global.botao} onPress={enviar} disabled={enviando}>
        {enviando ? <ActivityIndicator color={Colors.text} /> : <Text style={Global.textoBotao}>Cadastrar</Text>}
      </TouchableOpacity>

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={Global.link}>Já tem conta? Entre</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
