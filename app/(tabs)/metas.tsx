import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import BarraProgresso from "../../src/components/BarraProgresso";
import CabecalhoTela, { BotaoIcone } from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Icone, { NomeIcone } from "../../src/components/Icone";
import Tela from "../../src/components/Tela";
import { useProgresso } from "../../src/hooks/useProgresso";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import type { Conquista } from "../../src/utils/gamificacao";

// Minhas Metas: a meta principal é a do cadastro (ficar sem o vício por N dias);
// as "Metas Ativas" são as próximas conquistas, com o quanto já foi feito.
export default function Metas() {
  const { usuario, resumo, gamificacao, erro, carregando } = useProgresso();
  const [todas, setTodas] = useState(false);

  const pendentes = gamificacao?.conquistas.filter((c) => !c.desbloqueada) ?? [];
  const lista = todas ? (gamificacao?.conquistas ?? []) : pendentes.slice(0, 3);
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

      <Cartao style={styles.principal}>
        <View style={styles.linhaPrincipal}>
          <Icone nome="bullseye-arrow" tamanho={64} cor={Colors.magenta} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tituloPrincipal}>Meta Principal</Text>
            <Text style={styles.descricao}>
              {usuario.vicioNome ? `Ficar sem ${usuario.vicioNome.toLowerCase()}` : "Manter o foco"} por {usuario.metaDias} dias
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
        <Text style={styles.secao}>{todas ? "Todas as conquistas" : "Metas Ativas"}</Text>
        <TouchableOpacity onPress={() => setTodas(!todas)} style={styles.verTodas}>
          <Text style={styles.link}>{todas ? "Ver menos" : "Ver todas"}</Text>
          <Icone nome={todas ? "chevron-up" : "chevron-right"} tamanho={18} cor={Colors.accent} />
        </TouchableOpacity>
      </View>

      {gamificacao && lista.length === 0 && <Text style={Global.vazio}>Você desbloqueou todas as conquistas! 🏆</Text>}
      {lista.map((c, i) => (
        <ItemMeta key={c.id} conquista={c} rosa={i % 2 === 0} />
      ))}

      <TouchableOpacity onPress={() => router.push("/stats")} style={styles.estatisticas}>
        <Icone nome="chart-box-outline" tamanho={20} cor={Colors.accent} />
        <Text style={styles.link}>Ver estatísticas</Text>
      </TouchableOpacity>
    </Tela>
  );
}

const ICONE_TIPO: Record<Conquista["tipo"], NomeIcone> = {
  sequencia: "run-fast",
  total: "book-open-variant",
  registros: "flag-checkered",
};

function ItemMeta({ conquista, rosa }: { conquista: Conquista; rosa: boolean }) {
  const percentual = (conquista.atual / conquista.alvo) * 100;
  return (
    <Cartao style={styles.item}>
      <Icone
        nome={conquista.desbloqueada ? "trophy" : ICONE_TIPO[conquista.tipo]}
        tamanho={30}
        cor={conquista.desbloqueada ? Colors.amarelo : rosa ? Colors.magenta : Colors.azul}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.tituloItem}>{conquista.titulo}</Text>
        <Text style={styles.descricaoItem}>
          {conquista.descricao} · {conquista.atual}/{conquista.alvo}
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
  tituloItem: { color: Colors.text, fontFamily: Fontes.media, fontSize: 14 },
  descricaoItem: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12 },
  percentualItem: { color: Colors.text, fontFamily: Fontes.media, fontSize: 12, minWidth: 34, textAlign: "right" },
  estatisticas: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 10 },
});
