import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Campo from "../../src/components/Campo";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import VicioSelector from "../../src/components/VicioSelector";
import { useAuth, useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { usuarios, vicios } from "../../src/services/controlplus";
import { Global } from "../../src/styles/global";
import { formatarMoeda, lerMoeda } from "../../src/utils/moeda";
import { validarPerfil } from "../../src/utils/validacao";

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
  const [gasto, setGasto] = useState(usuario.gastoDiario != null ? formatarMoeda(usuario.gastoDiario).replace("R$ ", "") : "");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function salvar() {
    const erro = validarPerfil({ nome, email, metaDias, vicio, vicioDescricao });
    const gastoDiario = lerMoeda(gasto);
    if (erro || !vicio || Number.isNaN(gastoDiario)) {
      setMensagem(erro ?? (Number.isNaN(gastoDiario) ? "Gasto diário inválido. Use, por exemplo, 12,50." : ""));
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
        gastoDiario,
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
      <CabecalhoTela titulo="Editar Perfil" voltar />

      <Text style={Global.rotulo}>Nome</Text>
      <Campo icone="account-outline" value={nome} onChangeText={setNome} placeholder="Nome completo" />
      <Text style={Global.rotulo}>E-mail</Text>
      <Campo icone="email-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="E-mail" />
      <Text style={Global.rotulo}>Meta (dias sem o vício)</Text>
      <Campo icone="bullseye-arrow" value={metaDias} onChangeText={setMetaDias} keyboardType="number-pad" placeholder="Ex.: 30" />
      <Text style={Global.rotulo}>Quanto gastava por dia com o vício (R$)</Text>
      <Campo icone="cash" value={gasto} onChangeText={setGasto} keyboardType="decimal-pad" placeholder="Ex.: 12,50 (opcional)" />

      {catalogo.dados && (
        <VicioSelector
          opcoes={catalogo.dados}
          valor={vicio}
          descricao={vicioDescricao}
          onChange={setVicio}
          onDescricao={setVicioDescricao}
        />
      )}

      <PrimaryButton titulo="Salvar" seta onPress={salvar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}
    </Tela>
  );
}
