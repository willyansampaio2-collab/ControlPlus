import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BarraProgresso from "../../src/components/BarraProgresso";
import CabecalhoTela, { BotaoIcone } from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Icone, { NomeIcone } from "../../src/components/Icone";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { useProgresso } from "../../src/hooks/useProgresso";
import { conquistas } from "../../src/services/controlplus";
import type { ConquistaApi } from "../../src/types/api";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";

// Minhas Metas: a meta principal é a do cadastro (ficar sem o vício por N dias);
// as "Metas Ativas" são as próximas conquistas, com o quanto já foi feito.
// As conquistas vêm da API, que as guarda no banco quando são desbloqueadas.
export default function Metas() {
  const { token } = useSessao();
  const { usuario, ativo, resumo, erro, carregando } = useProgresso();
  const catalogo = useCarregar(() => conquistas.listar(token, usuario.id));
  const [todas, setTodas] = useState(false);

  const todasConquistas = catalogo.dados ?? [];
  const pendentes = todasConquistas.filter((c) => !c.desbloqueada);
  const lista = todas ? todasConquistas : pendentes.slice(0, 3);
  const ganhas = todasConquistas.length - pendentes.length;
  const cumpridos = Math.min(resumo?.diasCumpridos ?? 0, usuario.metaDias);

  return (
    <Tela>
      <CabecalhoTela
        titulo="Minhas Metas"
        voltar
        direita={<BotaoIcone icone="plus" rotulo="Alterar meta" onPress={() => router.push("/editar-perfil")} />}
      />

      {carregando && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}
      {catalogo.erro && <Text style={Global.erro}>{catalogo.erro}</Text>}

      <Cartao style={styles.principal}>
        <View style={styles.linhaPrincipal}>
          <Icone nome="bullseye-arrow" tamanho={64} cor={Colors.magenta} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tituloPrincipal}>Meta Principal</Text>
            <Text style={styles.descricao}>
              {ativo ? `Ficar sem ${ativo.nome.toLowerCase()}` : "Manter o foco"} por {usuario.metaDias} dias
            </Text>
          </View>
        </View>
        <View style={styles.linhaBarra}>
          <View style={{ flex: 1 }}>
            <BarraProgresso percentual={resumo?.percentualMeta ?? 0} />
          </View>
          <Text style={styles.percentual}>{Math.round(resumo?.percentualMeta ?? 0)}%</Text>
        </View>
        <Text style={styles.contagem}>
          {resumo?.metaAtingida ? "Meta atingida! 🎉  " : ""}
          {cumpridos} / {usuario.metaDias} dias
        </Text>
      </Cartao>

      <View style={styles.tituloSecao}>
        <Text style={styles.secao}>
          {todas ? `Conquistas (${ganhas}/${todasConquistas.length})` : "Metas Ativas"}
        </Text>
        <TouchableOpacity onPress={() => setTodas(!todas)} style={styles.verTodas}>
          <Text style={styles.link}>{todas ? "Ver menos" : "Ver todas"}</Text>
          <Icone nome={todas ? "chevron-up" : "chevron-right"} tamanho={18} cor={Colors.accent} />
        </TouchableOpacity>
      </View>

      {catalogo.dados && lista.length === 0 && <Text style={Global.vazio}>Você desbloqueou todas as conquistas! 🏆</Text>}
      {lista.map((c, i) => (
        <ItemMeta key={c.codigo} conquista={c} rosa={i % 2 === 0} />
      ))}

      <TouchableOpacity onPress={() => router.push("/stats")} style={styles.estatisticas}>
        <Icone nome="chart-box-outline" tamanho={20} cor={Colors.accent} />
        <Text style={styles.link}>Ver estatísticas</Text>
      </TouchableOpacity>
    </Tela>
  );
}

const ICONE_TIPO: Record<ConquistaApi["tipo"], NomeIcone> = {
  SEQUENCIA: "run-fast",
  TOTAL: "book-open-variant",
  REGISTROS: "flag-checkered",
  META: "flag-variant",
};

function ItemMeta({ conquista, rosa }: { conquista: ConquistaApi; rosa: boolean }) {
  const percentual = (conquista.atual / conquista.alvo) * 100;
  return (
    <Cartao style={[styles.item, conquista.desbloqueada && styles.ganha]}>
      <Icone
        nome={conquista.desbloqueada ? "trophy" : ICONE_TIPO[conquista.tipo]}
        tamanho={30}
        cor={conquista.desbloqueada ? Colors.amarelo : rosa ? Colors.magenta : Colors.azul}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.tituloItem}>{conquista.titulo}</Text>
        <Text style={styles.descricaoItem}>
          {conquista.descricao} · {conquista.desbloqueada ? `+${conquista.xp} XP ganhos` : `${conquista.atual}/${conquista.alvo} · ${conquista.xp} XP`}
        </Text>
        <View style={styles.linhaBarra}>
          <View style={{ flex: 1 }}>
            <BarraProgresso percentual={percentual} rosa={rosa} />
          </View>
          <Text style={styles.percentualItem}>{Math.round(percentual)}%</Text>
        </View>
      </View>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  principal: { paddingVertical: 20 },
  linhaPrincipal: { flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 16 },
  tituloPrincipal: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16 },
  descricao: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, marginTop: 2 },
  linhaBarra: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  percentual: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 14 },
  contagem: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, textAlign: "right", marginTop: 6 },
  tituloSecao: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 10 },
  secao: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 16 },
  verTodas: { flexDirection: "row", alignItems: "center" },
  link: { color: Colors.accent, fontFamily: Fontes.media, fontSize: 13 },
  item: { flexDirection: "row", alignItems: "center", gap: 14 },
  ganha: { borderColor: "rgba(250, 204, 21, 0.55)", boxShadow: "0 0 18px rgba(250, 204, 21, 0.3)" },
  tituloItem: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
  descricaoItem: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
  percentualItem: { color: Colors.text, fontFamily: Fontes.media, fontSize: 12, minWidth: 34, textAlign: "right" },
  estatisticas: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 10 },
});
