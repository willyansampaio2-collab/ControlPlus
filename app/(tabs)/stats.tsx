import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import AnelProgresso from "../../src/components/AnelProgresso";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Chips from "../../src/components/Chips";
import Icone, { NomeIcone } from "../../src/components/Icone";
import Tela from "../../src/components/Tela";
import { useProgresso } from "../../src/hooks/useProgresso";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { resumirPeriodo } from "../../src/utils/estatisticas";

type Periodo = "7" | "30" | "90";
const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: "7", rotulo: "7 dias" },
  { valor: "30", rotulo: "30 dias" },
  { valor: "90", rotulo: "90 dias" },
];

// Estatísticas por período, calculadas dos registros; % de meta e sequências vêm da API.
export default function Stats() {
  const { usuario, resumo, registros, gamificacao, erro, carregando } = useProgresso();
  const [periodo, setPeriodo] = useState<Periodo>("30");
  const dados = registros ? resumirPeriodo(registros, Number(periodo), usuario.dataInicio) : null;
  const conquistas = gamificacao?.conquistas.filter((c) => c.desbloqueada).length ?? 0;
  const variacao = dados?.variacao ?? null;

  return (
    <Tela>
      <CabecalhoTela titulo="Estatísticas" icone="chart-bar" voltar />
      <Chips opcoes={PERIODOS} valor={periodo} onChange={setPeriodo} />

      {carregando && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}

      {dados && resumo && gamificacao && (
        <>
          <Cartao style={styles.progresso}>
            <Text style={styles.secao}>Seu progresso</Text>
            <View style={styles.linhaAnel}>
              <AnelProgresso percentual={dados.percentual} tamanho={112} espessura={10}>
                <Text style={styles.percentual}>{dados.percentual}%</Text>
              </AnelProgresso>
              <View style={{ flex: 1 }}>
                {variacao === null ? (
                  <Text style={styles.comparado}>dias sem recaída{"\n"}nos últimos {periodo} dias</Text>
                ) : (
                  <>
                    <View style={styles.linhaVariacao}>
                      <Icone nome={variacao >= 0 ? "trending-up" : "trending-down"} tamanho={22} cor={variacao >= 0 ? Colors.success : Colors.error} />
                      <Text style={[styles.variacao, { color: variacao >= 0 ? Colors.success : Colors.error }]}>
                        {variacao >= 0 ? "+" : ""}
                        {variacao}%
                      </Text>
                    </View>
                    <Text style={styles.comparado}>comparado aos{"\n"}{periodo} dias anteriores</Text>
                  </>
                )}
              </View>
            </View>
          </Cartao>

          <View style={styles.grade}>
            <Metrica emoji="🔥" valor={gamificacao.pontos} rotulo="pontos" />
            <Metrica emoji="⭐" valor={conquistas} rotulo="conquistas" />
          </View>
          <View style={styles.grade}>
            <Metrica icone="calendar-check" cor={Colors.accent} valor={dados.diasLivres} rotulo="dias livres" />
            <Metrica icone="check-circle" cor={Colors.success} valor={`${Math.round(resumo.percentualMeta)}%`} rotulo="de meta" />
          </View>

          <Cartao style={styles.banner}>
            <Text style={styles.trofeu}>🏆</Text>
            <Text style={styles.bannerTexto}>
              Sua melhor sequência: {resumo.melhorSequencia} {resumo.melhorSequencia === 1 ? "dia" : "dias"}.{" "}
              {resumo.sequenciaAtual >= resumo.melhorSequencia && resumo.melhorSequencia > 0 ? "Você está no seu recorde!" : "Continue firme!"}
            </Text>
          </Cartao>
        </>
      )}
    </Tela>
  );
}

function Metrica(props: { emoji?: string; icone?: NomeIcone; cor?: string; valor: number | string; rotulo: string }) {
  return (
    <Cartao style={styles.metrica}>
      {props.emoji ? <Text style={styles.emoji}>{props.emoji}</Text> : <Icone nome={props.icone!} tamanho={26} cor={props.cor!} />}
      <View style={{ flex: 1 }}>
        <Text style={styles.valor}>{props.valor}</Text>
        <Text style={styles.rotulo}>{props.rotulo}</Text>
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  progresso: { paddingVertical: 18 },
  secao: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16, marginBottom: 12 },
  linhaAnel: { flexDirection: "row", alignItems: "center", gap: 20 },
  percentual: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 26 },
  linhaVariacao: { flexDirection: "row", alignItems: "center", gap: 4 },
  variacao: { fontFamily: Fontes.semi, fontSize: 20 },
  comparado: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 2 },
  grade: { flexDirection: "row", gap: 10 },
  metrica: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14 },
  emoji: { fontSize: 24 },
  valor: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 18 },
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 11 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(88, 28, 180, 0.55)",
    borderColor: "rgba(199, 125, 255, 0.45)",
  },
  trofeu: { fontSize: 30 },
  bannerTexto: { flex: 1, color: Colors.text, fontFamily: Fontes.media, fontSize: 13 },
});
