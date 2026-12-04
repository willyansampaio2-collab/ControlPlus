import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import AnelProgresso from "../../src/components/AnelProgresso";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Chips from "../../src/components/Chips";
import Icone, { NomeIcone } from "../../src/components/Icone";
import Tela from "../../src/components/Tela";
import BarraProgresso from "../../src/components/BarraProgresso";
import { useCarregar } from "../../src/hooks/useCarregar";
import { useProgresso } from "../../src/hooks/useProgresso";
import { gatilhos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { resumirPeriodo } from "../../src/utils/estatisticas";
import { contarGatilhos } from "../../src/utils/gamificacao";
import { HUMORES } from "../../src/utils/humor";
import { descreverGasto, economiaNaUnidade, projecao } from "../../src/utils/gasto";
import { formatarMoeda } from "../../src/utils/moeda";

type Periodo = "7" | "30" | "90";
const PERIODOS: { valor: Periodo; rotulo: string }[] = [
  { valor: "7", rotulo: "7 dias" },
  { valor: "30", rotulo: "30 dias" },
  { valor: "90", rotulo: "90 dias" },
];

// Estatísticas por período, calculadas dos registros; % de meta e sequências vêm da API.
export default function Stats() {
  const { ativo, vicios, resumo, registros, gamificacao, erro, carregando } = useProgresso();
  const [periodo, setPeriodo] = useState<Periodo>("30");
  const dados = registros && ativo ? resumirPeriodo(registros, Number(periodo), ativo.dataInicio) : null;
  const conquistas = gamificacao?.conquistas.filter((c) => c.desbloqueada).length ?? 0;
  const variacao = dados?.variacao ?? null;
  const catalogo = useCarregar(gatilhos.listar);
  const nomes = new Map((catalogo.dados ?? []).map((g) => [g.codigo, g.nome]));
  const contagemGatilhos = registros ? contarGatilhos(registros) : [];
  const maiorGatilho = contagemGatilhos[0]?.vezes ?? 1;
  // Humor registrado em cada tipo de dia: ajuda a ver como a pessoa se sente.
  const comHumor = (registros ?? []).filter((r) => r.humor);

  return (
    <Tela>
      <CabecalhoTela titulo="Estatísticas" icone="chart-bar" voltar />
      {ativo && (vicios?.length ?? 0) > 1 && <Text style={styles.nomeVicio}>{ativo.nome} (troque na tela inicial)</Text>}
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
            <Metrica emoji="⚡" valor={gamificacao.pontos} rotulo={`XP · nível ${gamificacao.nivel.numero}`} />
            <Metrica emoji="⭐" valor={conquistas} rotulo="conquistas" />
          </View>
          {/* XP, nível e conquistas são da conta: somam todos os vícios. */}
          {(vicios?.length ?? 0) > 1 && <Text style={[styles.nomeVicio, { marginTop: 0 }]}>XP e conquistas somam todos os seus vícios.</Text>}
          <View style={styles.grade}>
            <Metrica icone="calendar-check" cor={Colors.accent} valor={dados.diasLivres} rotulo="dias livres" />
            <Metrica icone="check-circle" cor={Colors.success} valor={`${Math.round(resumo.percentualMeta)}%`} rotulo="de meta" />
          </View>
          {resumo.economia != null && (
            <Metrica emoji="💰" valor={formatarMoeda(resumo.economia)} rotulo="economizados nos dias sem recaída" />
          )}
          {ativo?.gastoValor != null && resumo.economia != null && <CartaoGasto valor={ativo.gastoValor} dias={ativo.gastoPeriodoDias} economia={resumo.economia} />}

          <Cartao>
            <Text style={styles.secao}>Seus gatilhos</Text>
            {contagemGatilhos.length === 0 ? (
              <Text style={styles.comparado}>Nenhum gatilho registrado. Quando houver recaída, marque o que levou a ela.</Text>
            ) : (
              <>
                <Text style={[styles.comparado, { marginTop: -6, marginBottom: 10 }]}>
                  Mais comum: {nomes.get(contagemGatilhos[0].codigo) ?? contagemGatilhos[0].codigo}. Fique atento nesses momentos.
                </Text>
                {contagemGatilhos.map((g) => (
                  <View key={g.codigo} style={styles.linhaGatilho}>
                    <Text style={styles.nomeGatilho}>{nomes.get(g.codigo) ?? g.codigo}</Text>
                    <View style={{ flex: 1 }}>
                      <BarraProgresso percentual={(g.vezes / maiorGatilho) * 100} rosa />
                    </View>
                    <Text style={styles.vezes}>{g.vezes}x</Text>
                  </View>
                ))}
              </>
            )}
          </Cartao>

          {comHumor.length > 0 && (
            <Cartao>
              <Text style={styles.secao}>Seu humor</Text>
              <View style={styles.linhaHumor}>
                {HUMORES.map((h) => (
                  <View key={h.valor} style={styles.humor}>
                    <Text style={styles.emoji}>{h.emoji}</Text>
                    <Text style={styles.valor}>{comHumor.filter((r) => r.humor === h.valor).length}</Text>
                  </View>
                ))}
              </View>
            </Cartao>
          )}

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

// Gasto informado (ex.: R$ 120 por semana), a economia na mesma unidade e quanto
// esse gasto representa por semana, mês e ano, para dar noção do que se deixa de gastar.
function CartaoGasto({ valor, dias, economia }: { valor: number; dias: number; economia: number }) {
  const p = projecao(valor, dias);
  return (
    <Cartao>
      <Text style={styles.secao}>Seu gasto com o vício</Text>
      <Text style={styles.comparado}>
        Você gastava {descreverGasto(valor, dias)}. Até agora economizou o equivalente a {economiaNaUnidade(economia, valor, dias)}.
      </Text>
      <View style={[styles.grade, { marginTop: 12 }]}>
        {[
          { rotulo: "por semana", valor: p.semana },
          { rotulo: "por mês", valor: p.mes },
          { rotulo: "por ano", valor: p.ano },
        ].map((item) => (
          <View key={item.rotulo} style={{ flex: 1, alignItems: "center" }}>
            <Text style={[styles.valor, { fontSize: 15 }]}>{formatarMoeda(item.valor)}</Text>
            <Text style={styles.rotulo}>{item.rotulo}</Text>
          </View>
        ))}
      </View>
    </Cartao>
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
  nomeVicio: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, textAlign: "center", marginTop: -8, marginBottom: 10 },
  linhaGatilho: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  nomeGatilho: { color: Colors.text, fontFamily: Fontes.normal, fontSize: 13, width: 110 },
  vezes: { color: Colors.textSecondary, fontFamily: Fontes.media, fontSize: 12, minWidth: 26, textAlign: "right" },
  linhaHumor: { flexDirection: "row", justifyContent: "space-between" },
  humor: { alignItems: "center", flex: 1 },
  bannerTexto: { flex: 1, color: Colors.text, fontFamily: Fontes.media, fontSize: 13 },
});
