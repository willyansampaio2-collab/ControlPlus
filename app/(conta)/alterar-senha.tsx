import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Campo from "../../src/components/Campo";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { usuarios } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { validarNovaSenha } from "../../src/utils/validacao";

// Troca de senha (PUT /usuarios/{id}/senha). A API confere a senha atual.
export default function AlterarSenha() {
  const { token, usuario } = useSessao();
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    const erro = validarNovaSenha(atual, nova, confirmar);
    if (erro) {
      setMensagem(erro);
      return;
    }
    setEnviando(true);
    setMensagem("");
    try {
      await usuarios.alterarSenha(token, usuario.id, atual, nova);
      setSucesso(true);
      setAtual("");
      setNova("");
      setConfirmar("");
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível alterar a senha.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela>
      <CabecalhoTela titulo="Alterar Senha" voltar />
      <Text style={styles.explicacao}>Por segurança, confirme a senha atual antes de escolher a nova.</Text>

      <Campo icone="lock-outline" senha placeholder="Senha atual" value={atual} onChangeText={setAtual} />
      <Campo icone="lock-reset" senha placeholder="Nova senha" value={nova} onChangeText={setNova} />
      <Campo icone="lock-check-outline" senha placeholder="Confirmar nova senha" value={confirmar} onChangeText={setConfirmar} />

      <PrimaryButton titulo="Salvar nova senha" onPress={salvar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}
      {sucesso && <Text style={styles.sucesso}>Senha alterada! Use a nova senha no próximo login.</Text>}
      {sucesso && <PrimaryButton titulo="Voltar" variante="contorno" onPress={() => router.back()} />}
    </Tela>
  );
}

const styles = StyleSheet.create({
  explicacao: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, marginBottom: 16 },
  sucesso: { color: Colors.success, fontFamily: Fontes.media, textAlign: "center", marginTop: 14 },
});
