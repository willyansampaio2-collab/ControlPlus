import { router } from "expo-router";
import { useState } from "react";
import { Text, TextInput, TouchableOpacity } from "react-native";
import Header from "../src/components/Header";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
import VicioSelector from "../src/components/VicioSelector";
import { useAuth, useSessao } from "../src/context/AuthContext";
import { useCarregar } from "../src/hooks/useCarregar";
import { usuarios, vicios } from "../src/services/controlplus";
import { Colors } from "../src/styles/colors";
import { Global } from "../src/styles/global";
import { validarPerfil } from "../src/utils/validacao";

// Edição de nome, e-mail, meta e vício (PUT /usuarios/{id}).
export default function EditarPerfil() {
  const { token, usuario } = useSessao();
  const { atualizarUsuario } = useAuth();
  const catalogo = useCarregar(vicios.listar);
  const [nome, setNome] = useState(usuario.nome);
  const [email, setEmail] = useState(usuario.email);
  const [metaDias, setMetaDias] = useState(String(usuario.metaDias));
  const [vicio, setVicio] = useState<string | null>(usuario.vicio);
  const [vicioDescricao, setVicioDescricao] = useState(usuario.vicio === "OUTRO" ? (usuario.vicioNome ?? "") : "");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    const erro = validarPerfil({ nome, email, metaDias, vicio, vicioDescricao });
    if (erro || !vicio) {
      setMensagem(erro ?? "");
      return;
    }
    setEnviando(true);
    setMensagem("");
    try {
      const atualizado = await usuarios.atualizar(token, usuario.id, {
        nome: nome.trim(),
        email: email.trim(),
        metaDias: Number(metaDias),
        vicio,
        vicioDescricao: vicio === "OUTRO" ? vicioDescricao.trim() : undefined,
      });
      atualizarUsuario(atualizado);
      router.back();
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <Header titulo="Editar perfil" />

      {catalogo.dados && (
        <VicioSelector
          opcoes={catalogo.dados}
          valor={vicio}
          descricao={vicioDescricao}
          onChange={setVicio}
          onDescricao={setVicioDescricao}
        />
      )}

      <Text style={Global.rotulo}>Nome</Text>
      <TextInput style={Global.input} value={nome} onChangeText={setNome} placeholderTextColor={Colors.textSecondary} />

      <Text style={Global.rotulo}>E-mail</Text>
      <TextInput
        style={Global.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={Global.rotulo}>Meta (dias sem o vício)</Text>
      <TextInput style={Global.input} value={metaDias} onChangeText={setMetaDias} keyboardType="number-pad" />

      <PrimaryButton titulo="Salvar" onPress={salvar} carregando={enviando} />

      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <TouchableOpacity onPress={() => router.back()}>
        <Text style={Global.link}>Cancelar</Text>
      </TouchableOpacity>
    </Tela>
  );
}
