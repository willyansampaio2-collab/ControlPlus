import { router } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity } from "react-native";
import Header from "../src/components/Header";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
import VicioSelector from "../src/components/VicioSelector";
import { useAuth } from "../src/context/AuthContext";
import { useCarregar } from "../src/hooks/useCarregar";
import { ApiError } from "../src/services/api";
import { vicios } from "../src/services/controlplus";
import { Colors } from "../src/styles/colors";
import { Global } from "../src/styles/global";
import { validarCadastro } from "../src/utils/validacao";

export default function RegisterScreen() {
  const { cadastrar } = useAuth();
  const catalogo = useCarregar(vicios.listar);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [metaDias, setMetaDias] = useState("30");
  const [vicio, setVicio] = useState<string | null>(null);
  const [vicioDescricao, setVicioDescricao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    const erro = validarCadastro({ nome, email, senha, confirmarSenha, metaDias, vicio, vicioDescricao });
    if (erro || !vicio) {
      setMensagem(erro ?? "");
      return;
    }

    setEnviando(true);
    setMensagem("");
    try {
      await cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        metaDias: Number(metaDias),
        vicio,
        vicioDescricao: vicio === "OUTRO" ? vicioDescricao.trim() : undefined,
      });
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
    <Tela>
      <Header logo titulo="Criar conta" subtitulo="Escolha o que quer controlar e defina sua meta." />

      {catalogo.dados ? (
        <VicioSelector
          opcoes={catalogo.dados}
          valor={vicio}
          descricao={vicioDescricao}
          onChange={setVicio}
          onDescricao={setVicioDescricao}
        />
      ) : (
        catalogo.erro && <Text style={Global.erro}>{catalogo.erro}</Text>
      )}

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

      <Text style={Global.rotulo}>Meta (dias sem o vício)</Text>
      <TextInput
        style={Global.input}
        placeholder="Ex.: 30"
        placeholderTextColor={Colors.textSecondary}
        value={metaDias}
        onChangeText={setMetaDias}
        keyboardType="number-pad"
      />

      <PrimaryButton titulo="Cadastrar" onPress={enviar} carregando={enviando} />

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.push("/login")}>
        <Text style={Global.link}>Já tem conta? Entre</Text>
      </TouchableOpacity>
    </Tela>
  );
}
