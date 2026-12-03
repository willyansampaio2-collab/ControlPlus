import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import Cartao from "../../src/components/Cartao";
import Header from "../../src/components/Header";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";

// Números calculados pela API em GET /usuarios/{id}/progressos/resumo.
export default function Stats() {
  const { token, usuario } = useSessao();
  const { dados, erro, carregando } = useCarregar(() => progressos.resumo(token, usuario.id));

  return (
    <Tela>
      <Header titulo="Estatísticas" subtitulo={usuario.vicioNome ? `Livre de: ${usuario.vicioNome}` : undefined} />

      {carregando && !dados && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}

      {dados && (
        <>
          <Cartao>
            <Text style={Global.secao}>PROGRESSO DA META</Text>
            <Text style={styles.percentual}>{Math.round(dados.percentualMeta)}%</Text>
            <View style={styles.barra}>
              <View style={[styles.preenchido, { width: `${Math.min(dados.percentualMeta, 100)}%` }]} />
            </View>
            <Text style={styles.detalhe}>
              {dados.metaAtingida ? "Meta atingida! 🎉" : `${dados.diasCumpridos} de ${dados.metaDias} dias`}
            </Text>
          </Cartao>

          <View style={styles.linha}>
            <Metrica icone="flame" rotulo="Sequência atual" valor={dados.sequenciaAtual} unidade="dias" destaque />
            <Metrica icone="trophy" rotulo="Melhor sequência" valor={dados.melhorSequencia} unidade="dias" />
          </View>
          <View style={styles.linha}>
            <Metrica icone="calendar" rotulo="Dias registrados" valor={dados.totalRegistros} unidade="dias" />
            <Metrica icone="alert-circle" rotulo="Recaídas" valor={dados.totalRegistros - dados.diasCumpridos} unidade="dias" />
          </View>
        </>
      )}
    </Tela>
  );
}

type Icone = ComponentProps<typeof Ionicons>["name"];

function Metrica(props: { icone: Icone; rotulo: string; valor: number; unidade: string; destaque?: boolean }) {
  return (
    <Cartao style={[styles.metrica, props.destaque && styles.destaque]}>
      <Ionicons name={props.icone} size={22} color={props.destaque ? Colors.text : Colors.primaryLight} />
      <Text style={styles.valor}>{props.valor}</Text>
      <Text style={styles.rotulo}>
        {props.rotulo} · {props.unidade}
      </Text>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  percentual: { color: Colors.text, fontSize: 44, fontWeight: "700" },
  barra: { height: 10, borderRadius: 5, backgroundColor: Colors.backgroundSecondary, marginVertical: 10, overflow: "hidden" },
  preenchido: { height: "100%", backgroundColor: Colors.primaryLight, borderRadius: 5 },
  detalhe: { color: Colors.textSecondary },
  linha: { flexDirection: "row", gap: 12 },
  metrica: { flex: 1, alignItems: "flex-start" },
  destaque: { backgroundColor: Colors.primary, borderColor: Colors.primaryLight },
  valor: { color: Colors.text, fontSize: 32, fontWeight: "700", marginTop: 8 },
  rotulo: { color: Colors.textSecondary, fontSize: 12, marginTop: 2 },
});
