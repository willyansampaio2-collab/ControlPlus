import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import { descreverGasto, GastoForm, lerGasto, PERIODOS } from "../utils/gasto";
import Campo from "./Campo";
import Chips from "./Chips";

type Props = { valor: GastoForm; onChange: (valor: GastoForm) => void; titulo?: string };

const OUTRO = "outro";

// Quanto gastava com o vício e a cada quanto tempo: valor + pílulas
// (por dia / por semana / por mês / outro). Em "Outro" aparece "a cada N dias",
// para casos como um maço que dura 3 dias ou um vape que dura 10.
export default function CampoGasto({ valor, onChange, titulo }: Props) {
  const ehPronto = PERIODOS.some((p) => String(p.dias) === valor.periodoDias);
  const [outro, setOutro] = useState(!ehPronto);
  const selecionado = outro ? OUTRO : valor.periodoDias;
  const opcoes = [...PERIODOS.map((p) => ({ valor: String(p.dias), rotulo: p.rotulo })), { valor: OUTRO, rotulo: "Outro" }];

  function escolher(opcao: string) {
    if (opcao === OUTRO) {
      setOutro(true);
      onChange({ ...valor, periodoDias: ehPronto ? "" : valor.periodoDias });
    } else {
      setOutro(false);
      onChange({ ...valor, periodoDias: opcao });
    }
  }

  const lido = lerGasto(valor);
  const resumo = "erro" in lido || lido.gastoValor == null ? null : descreverGasto(lido.gastoValor, lido.gastoPeriodoDias);

  return (
    <View>
      <Text style={styles.rotulo}>{titulo ?? "Quanto você gastava com isso? (opcional)"}</Text>
      <Campo
        icone="cash"
        value={valor.valor}
        onChangeText={(texto) => onChange({ ...valor, valor: texto })}
        keyboardType="decimal-pad"
        placeholder="Valor em R$ (ex.: 120,00)"
        accessibilityLabel="Valor gasto"
      />
      <Chips opcoes={opcoes} valor={selecionado} onChange={escolher} />
      {outro && (
        <Campo
          icone="calendar-refresh"
          value={valor.periodoDias}
          onChangeText={(texto) => onChange({ ...valor, periodoDias: texto.replace(/\D/g, "") })}
          keyboardType="number-pad"
          placeholder="Dura quantos dias? (ex.: 3)"
          accessibilityLabel="A cada quantos dias"
          maxLength={3}
        />
      )}
      {resumo && <Text style={styles.resumo}>{resumo}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  rotulo: { color: Colors.textSecondary, fontFamily: Fontes.media, fontSize: 13, marginBottom: 8 },
  resumo: { color: Colors.accent, fontFamily: Fontes.media, fontSize: 12, marginTop: -4, marginBottom: 12, textAlign: "center" },
});
