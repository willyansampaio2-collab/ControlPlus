import { router } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AnelProgresso from "../../src/components/AnelProgresso";
import Avatar from "../../src/components/Avatar";
import { BotaoIcone } from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import CartaoNivel from "../../src/components/CartaoNivel";
import ContadorAoVivo from "../../src/components/ContadorAoVivo";
import GraficoLinha from "../../src/components/GraficoLinha";
import Icone from "../../src/components/Icone";
import Logo from "../../src/components/Logo";
import PrimaryButton from "../../src/components/PrimaryButton";
import SeletorVicios from "../../src/components/SeletorVicios";
import Tela from "../../src/components/Tela";
import { useProgresso } from "../../src/hooks/useProgresso";
import { useReduzirMovimento } from "../../src/hooks/useReduzirMovimento";
import CompanheiroAnimado from "../../src/mascote/CompanheiroAnimado";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import { serieSemana } from "../../src/utils/estatisticas";
import { fraseDoDia } from "../../src/utils/frases";
import { inicioSemRecaida } from "../../src/utils/gamificacao";
import { descreverPeriodo, economiaNaUnidade } from "../../src/utils/gasto";
import { formatarMoeda } from "../../src/utils/moeda";

// Mensagem do banner de acordo com o momento do usuário.
function incentivo(sequencia: number, registrouHoje: boolean, recaiuHoje: boolean) {
  if (recaiuHoje) return { titulo: "Recair faz parte do caminho.", texto: "Amanhã é um novo começo. Você consegue." };
  if (!registrouHoje) return { titulo: "Como foi o seu dia?", texto: "Registre seu progresso de hoje." };
  if (sequencia >= 3) return { titulo: "Você está indo muito bem!", texto: "Continue firme nos seus objetivos." };
  return { titulo: "Dia registrado!", texto: "Cada dia conta. Continue firme." };
}

export default function Home() {
  const { usuario, vicios, ativo, resumo, registros, gamificacao, registroDeHoje, erro, carregando } = useProgresso();
  const primeiroNome = usuario.nome.trim().split(" ")[0];
  const serie = serieSemana(registros ?? []);
  const reduzirMovimento = useReduzirMovimento();
  const banner = incentivo(resumo?.sequenciaAtual ?? 0, registroDeHoje !== null, registroDeHoje?.metaCumprida === false);

  return (
    <Tela>
      <View style={styles.topo}>
        <BotaoIcone icone="menu" rotulo="Configurações" onPress={() => router.push("/configuracoes")} />
        <Logo tamanho={30} horizontal />
        {/* O ponto vermelho avisa que o dia de hoje ainda não foi registrado. */}
        <BotaoIcone icone="bell-outline" rotulo="Notificações" ponto={!carregando && !registroDeHoje} onPress={() => router.push("/notificacoes")} />
      </View>

      <Cartao style={styles.saudacao}>
        <Avatar tamanho={46} />
        <View style={{ flex: 1 }}>
          <Text style={styles.ola}>Olá, {primeiroNome}!</Text>
          <Text style={styles.frase}>“{fraseDoDia()}”</Text>
        </View>
      </Cartao>

      {vicios && <SeletorVicios vicios={vicios} ativoId={ativo?.id ?? null} />}

      {registros && ativo && (
        <Cartao style={styles.contador}>
          <Text style={styles.secao}>Sem {ativo.nome.toLowerCase()} há</Text>
          <ContadorAoVivo desde={inicioSemRecaida(registros, ativo.dataInicio)} />
          {resumo?.economia != null ? (
            <Text style={styles.economia}>
              💰 {formatarMoeda(resumo.economia)} <Text style={styles.legenda}>economizados nos dias sem recaída</Text>
              {/* Com gasto semanal/mensal, mostra também na mesma unidade (ex.: "2 semanas"). */}
              {ativo.gastoValor != null && ativo.gastoPeriodoDias > 1 && (
                <Text style={styles.legenda}>
                  {"\n"}= {economiaNaUnidade(resumo.economia, ativo.gastoValor, ativo.gastoPeriodoDias)} de gasto ({formatarMoeda(ativo.gastoValor)}{" "}
                  {descreverPeriodo(ativo.gastoPeriodoDias)})
                </Text>
              )}
            </Text>
          ) : (
            <TouchableOpacity onPress={() => router.push("/vicios")}>
              <Text style={styles.link}>Informe quanto gastava (por dia, semana ou mês) para ver a economia</Text>
            </TouchableOpacity>
          )}
        </Cartao>
      )}

      {carregando ? (
        <ActivityIndicator color={Colors.primaryLight} style={{ marginVertical: 60 }} />
      ) : (
        <Cartao style={styles.progresso}>
          <AnelProgresso percentual={resumo?.percentualMeta ?? 0} tamanho={130} espessura={11}>
            <Text style={styles.percentual}>{Math.round(resumo?.percentualMeta ?? 0)}%</Text>
            <Text style={styles.legendaAnel}>da sua meta</Text>
          </AnelProgresso>
          <View style={styles.divisor} />
          <View style={styles.numeros}>
            <View>
              <View style={styles.linhaNumero}>
                <Text style={styles.emoji}>🔥</Text>
                <Text style={styles.numero}>{resumo?.sequenciaAtual ?? 0}</Text>
              </View>
              <Text style={styles.legenda}>dias seguidos</Text>
            </View>
            <View>
              <View style={styles.linhaNumero}>
                <Icone nome="chart-bar" tamanho={20} cor={Colors.accent} />
                <Text style={styles.numero}>{resumo?.diasCumpridos ?? 0} dias</Text>
              </View>
              <Text style={styles.legenda}>no total</Text>
            </View>
          </View>
        </Cartao>
      )}
      {erro && <Text style={Global.erro}>{erro}</Text>}
      {gamificacao && (
        <TouchableOpacity activeOpacity={0.85} onPress={() => router.push("/metas")}>
          <CartaoNivel nivel={gamificacao.nivel} xp={gamificacao.pontos} />
        </TouchableOpacity>
      )}

      <TouchableOpacity activeOpacity={0.8} onPress={() => router.push(registroDeHoje ? "/stats" : "/registrar")}>
        <Cartao style={styles.banner}>
          {/* Companheiro ControlPlus no estado neutro: a reação feliz/triste aparece só
              depois de um registro confirmado e some ao fechar (ver ProgressMascotModal). */}
          <CompanheiroAnimado estado="neutral" altura={72} animar={!reduzirMovimento} />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitulo}>{banner.titulo}</Text>
            <Text style={styles.bannerTexto}>{banner.texto}</Text>
          </View>
          <Icone nome="chevron-right" tamanho={24} cor={Colors.text} />
        </Cartao>
      </TouchableOpacity>

      {/* Função principal do app: fica sempre à mão na tela inicial. */}
      <PrimaryButton
        titulo={registroDeHoje ? "Dia de hoje registrado" : "Registrar progresso"}
        icone={registroDeHoje ? "check-circle-outline" : "plus-circle-outline"}
        onPress={() => router.push("/registrar")}
      />
      {/* Botão de emergência: respiração guiada e distrações para a vontade passar. */}
      <PrimaryButton titulo="SOS: estou com vontade" icone="lifebuoy" variante="perigo" onPress={() => router.push("/sos")} />

      <Cartao style={styles.grafico}>
        <View style={styles.tituloGrafico}>
          <Text style={styles.secao}>Seu progresso</Text>
          <TouchableOpacity onPress={() => router.push("/stats")} style={styles.verDetalhes}>
            <Text style={styles.link}>Ver detalhes</Text>
            <Icone nome="chevron-right" tamanho={18} cor={Colors.accent} />
          </TouchableOpacity>
        </View>
        <GraficoLinha valores={serie.valores} rotulos={serie.rotulos} />
      </Cartao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 52, marginBottom: 12 },
  saudacao: { flexDirection: "row", alignItems: "center", gap: 14 },
  ola: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 18 },
  frase: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, fontStyle: "italic", marginTop: 2 },
  contador: { paddingVertical: 16 },
  economia: { color: Colors.success, fontFamily: Fontes.semi, fontSize: 16, marginTop: 12 },
  progresso: { flexDirection: "row", alignItems: "center", paddingVertical: 20 },
  percentual: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 30, lineHeight: 36 },
  legendaAnel: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 11 },
  divisor: { width: 1, alignSelf: "stretch", backgroundColor: "rgba(92, 80, 200, 0.3)", marginHorizontal: 18 },
  numeros: { flex: 1, gap: 18 },
  linhaNumero: { flexDirection: "row", alignItems: "center", gap: 6 },
  emoji: { fontSize: 18 },
  numero: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 19 },
  legenda: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 2 },
  banner: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 14 },
  bannerTitulo: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
  bannerTexto: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
  grafico: { marginTop: 14 },
  tituloGrafico: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  secao: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16 },
  verDetalhes: { flexDirection: "row", alignItems: "center" },
  link: { color: Colors.accent, fontFamily: Fontes.media, fontSize: 13 },
});
