import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import Avatar from "../../src/components/Avatar";
import CabecalhoTela, { BotaoIcone } from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import CartaoNivel from "../../src/components/CartaoNivel";
import ItemMenu from "../../src/components/ItemMenu";
import Tela from "../../src/components/Tela";
import { useProgresso } from "../../src/hooks/useProgresso";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";

export default function Profile() {
  const { usuario, vicios, gamificacao } = useProgresso();
  // O app não tem nome de usuário: o "@" usa a parte do e-mail antes da arroba.
  const apelido = `@${usuario.email.split("@")[0]}`;

  return (
    <Tela>
      <CabecalhoTela
        titulo="Meu Perfil"
        direita={<BotaoIcone icone="cog-outline" rotulo="Configurações" onPress={() => router.push("/configuracoes")} />}
      />

      <View style={styles.identidade}>
        <Avatar tamanho={88} selo />
        <Text style={styles.nome}>{usuario.nome}</Text>
        <Text style={styles.apelido}>{apelido}</Text>
        {vicios && vicios.length > 0 && <Text style={styles.vicio}>Livre de: {vicios.map((v) => v.nome).join(", ")}</Text>}
      </View>

      <View style={styles.numeros}>
        <Numero valor={gamificacao?.sequenciaAtual ?? 0} rotulo="Dias seguidos" />
        <Numero valor={gamificacao?.pontos ?? 0} rotulo="XP" />
        <Numero valor={gamificacao?.conquistas.filter((c) => c.desbloqueada).length ?? 0} rotulo="Conquistas" />
      </View>
      {gamificacao && <CartaoNivel nivel={gamificacao.nivel} xp={gamificacao.pontos} />}

      <ItemMenu icone="format-list-checks" titulo="Meus vícios" onPress={() => router.push("/vicios")} />
      <ItemMenu icone="bullseye-arrow" titulo="Minhas Metas" onPress={() => router.push("/metas")} />
      <ItemMenu icone="calendar-month-outline" titulo="Meu Histórico" onPress={() => router.push("/history")} />
      <ItemMenu icone="cog-outline" titulo="Configurações" onPress={() => router.push("/configuracoes")} />
      <ItemMenu icone="help-circle-outline" titulo="Ajuda e Suporte" onPress={() => router.push("/ajuda")} />
      <ItemMenu icone="information-outline" titulo="Sobre o ControlPlus" onPress={() => router.push("/sobre")} />
    </Tela>
  );
}

function Numero({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <Cartao style={styles.numero}>
      <Text style={styles.valor}>{valor}</Text>
      <Text style={styles.rotulo}>{rotulo}</Text>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  identidade: { alignItems: "center", marginBottom: 18 },
  nome: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 19, marginTop: 12 },
  apelido: { color: Colors.accent, fontFamily: Fontes.normal, fontSize: 13 },
  vicio: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 4 },
  numeros: { flexDirection: "row", gap: 8, marginBottom: 8 },
  numero: { flex: 1, alignItems: "center", paddingVertical: 12, paddingHorizontal: 6 },
  valor: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 19 },
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 11, textAlign: "center" },
});
