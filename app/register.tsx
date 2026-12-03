import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Campo from "../src/components/Campo";
import Logo from "../src/components/Logo";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
import VicioSelector from "../src/components/VicioSelector";
import { useAuth } from "../src/context/AuthContext";
import { useCarregar } from "../src/hooks/useCarregar";
import { ApiError } from "../src/services/api";
import { vicios } from "../src/services/controlplus";
import { Colors } from "../src/styles/colors";
import { Fontes } from "../src/styles/fontes";
import { Global } from "../src/styles/global";
import { lerMoeda } from "../src/utils/moeda";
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
  const [gasto, setGasto] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    const erro = validarCadastro({ nome, email, senha, confirmarSenha, metaDias, vicio, vicioDescricao });
    const gastoDiario = lerMoeda(gasto);
    if (erro || !vicio || Number.isNaN(gastoDiario)) {
      setMensagem(erro ?? (Number.isNaN(gastoDiario) ? "Gasto diário inválido. Use, por exemplo, 12,50." : ""));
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
        gastoDiario,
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
      <View style={styles.topo}>
        <Logo tamanho={96} />
        <Text style={styles.titulo}>Criar sua conta</Text>
        <Text style={Global.subtitulo}>Comece sua jornada hoje mesmo</Text>
      </View>

      <Campo icone="account-outline" placeholder="Nome completo" value={nome} onChangeText={setNome} autoComplete="name" />
      <Campo
        icone="email-outline"
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
      />
      <Campo icone="lock-outline" senha placeholder="Senha" value={senha} onChangeText={setSenha} />
      <Campo icone="lock-outline" senha placeholder="Confirmar senha" value={confirmarSenha} onChangeText={setConfirmarSenha} />

      {/* Além do modelo: o app precisa saber o que acompanhar e por quantos dias. */}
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
      <Campo
        icone="bullseye-arrow"
        placeholder="Meta em dias (ex.: 30)"
        value={metaDias}
        onChangeText={setMetaDias}
        keyboardType="number-pad"
        accessibilityLabel="Meta em dias sem o vício"
      />
      <Campo
        icone="cash"
        placeholder="Quanto gastava por dia? (opcional, R$)"
        value={gasto}
        onChangeText={setGasto}
        keyboardType="decimal-pad"
        accessibilityLabel="Quanto gastava por dia com o vício, em reais"
      />

      <PrimaryButton titulo="Cadastrar" seta onPress={enviar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}

      <Text style={styles.jaTem}>
        Já tem uma conta?{" "}
        <Text style={styles.entrar} onPress={() => router.push("/login")}>
          Entrar
        </Text>
      </Text>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: "center", marginTop: 12, marginBottom: 24 },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 20, marginTop: 18, marginBottom: 2 },
  jaTem: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, textAlign: "center", marginTop: 20 },
  entrar: { color: Colors.accent, fontFamily: Fontes.semi },
});
