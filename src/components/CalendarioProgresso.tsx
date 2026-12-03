import { useMemo, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import type { Progresso } from "../types/api";
import { hojeIso } from "../utils/datas";
import { montarMes, NOMES_MESES, somarMeses } from "../utils/calendario";
import Cartao from "./Cartao";
import Icone from "./Icone";
import { Fontes } from "../styles/fontes";

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

// Calendário mensal: verde = dia sem recaída, vermelho = recaída, contorno = hoje.
export default function CalendarioProgresso({ registros }: { registros: Progresso[] }) {
  const hoje = hojeIso();
  const [visivel, setVisivel] = useState(() => {
    const agora = new Date();
    return { ano: agora.getFullYear(), mes: agora.getMonth() };
  });

  // Data -> meta cumprida, para consultar cada célula rapidamente.
  const porData = useMemo(() => new Map(registros.map((r) => [r.data, r.metaCumprida])), [registros]);
  const semanas = montarMes(visivel.ano, visivel.mes);

  return (
    <Cartao>
      <View style={styles.topo}>
        <TouchableOpacity
          onPress={() => setVisivel(somarMeses(visivel.ano, visivel.mes, -1))}
          accessibilityLabel="Mês anterior"
          hitSlop={10}
        >
          <Icone nome="chevron-left" tamanho={26} cor={Colors.primaryLight} />
        </TouchableOpacity>
        <Text style={styles.mes}>
          {NOMES_MESES[visivel.mes]} {visivel.ano}
        </Text>
        <TouchableOpacity
          onPress={() => setVisivel(somarMeses(visivel.ano, visivel.mes, 1))}
          accessibilityLabel="Próximo mês"
          hitSlop={10}
        >
          <Icone nome="chevron-right" tamanho={26} cor={Colors.primaryLight} />
        </TouchableOpacity>
      </View>

      <View style={styles.linha}>
        {SEMANA.map((letra, i) => (
          <Text key={i} style={[styles.celula, styles.semana]}>
            {letra}
          </Text>
        ))}
      </View>

      {semanas.map((semana, i) => (
        <View key={i} style={styles.linha}>
          {semana.map((dia, j) => {
            if (!dia) return <View key={j} style={styles.celula} />;
            const status = porData.get(dia.iso);
            return (
              <View
                key={j}
                style={[
                  styles.celula,
                  styles.dia,
                  status === true && styles.cumprido,
                  status === false && styles.recaida,
                  dia.iso === hoje && styles.hoje,
                ]}
                accessibilityLabel={`${dia.dia}: ${status === undefined ? "sem registro" : status ? "sem recaída" : "recaída"}`}
              >
                <Text style={[styles.numero, status !== undefined && styles.numeroMarcado]}>{dia.dia}</Text>
              </View>
            );
          })}
        </View>
      ))}

      <View style={styles.legenda}>
        <Legenda cor={Colors.success} texto="Sem recaída" />
        <Legenda cor={Colors.error} texto="Recaída" />
      </View>
    </Cartao>
  );
}

function Legenda({ cor, texto }: { cor: string; texto: string }) {
  return (
    <View style={styles.itemLegenda}>
      <View style={[styles.bolinha, { backgroundColor: cor }]} />
      <Text style={styles.textoLegenda}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  mes: { color: Colors.text, fontSize: 17, fontFamily: Fontes.semi },
  linha: { flexDirection: "row" },
  celula: { flex: 1, aspectRatio: 1, margin: 2, alignItems: "center", justifyContent: "center" },
  semana: { color: Colors.textSecondary, fontSize: 12, fontFamily: Fontes.media, textAlign: "center", aspectRatio: undefined, paddingVertical: 4 },
  dia: { borderRadius: 12, backgroundColor: "rgba(30, 24, 90, 0.6)" },
  cumprido: { backgroundColor: Colors.success + "33", borderWidth: 1, borderColor: Colors.success },
  recaida: { backgroundColor: Colors.error + "33", borderWidth: 1, borderColor: Colors.error },
  hoje: { borderWidth: 2, borderColor: Colors.magenta, boxShadow: "0 0 10px rgba(224, 64, 251, 0.6)" },
  numero: { color: Colors.textSecondary, fontSize: 14, fontFamily: Fontes.normal },
  numeroMarcado: { color: Colors.text, fontFamily: Fontes.semi },
  legenda: { flexDirection: "row", gap: 16, marginTop: 12, justifyContent: "center" },
  itemLegenda: { flexDirection: "row", alignItems: "center", gap: 6 },
  bolinha: { width: 10, height: 10, borderRadius: 5 },
  textoLegenda: { color: Colors.textSecondary, fontSize: 12, fontFamily: Fontes.normal },
});
