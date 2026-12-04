import { useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Icone from "../../src/components/Icone";
import PrimaryButton from "../../src/components/PrimaryButton";
import Tela from "../../src/components/Tela";
import CampoGasto from "../../src/components/CampoGasto";
import VicioSelector, { ICONES, VICIOS_PADRAO } from "../../src/components/VicioSelector";
import { useAuth, useSessao } from "../../src/context/AuthContext";
import { useVicioAtivo } from "../../src/context/VicioAtivoContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { acompanhamentos, vicios as catalogoVicios } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";
import { Global } from "../../src/styles/global";
import type { Acompanhamento } from "../../src/types/api";
import { descreverGasto, GastoForm, gastoInicial, lerGasto } from "../../src/utils/gasto";
import { formatarMoeda } from "../../src/utils/moeda";

// Meus vícios: lista os vícios acompanhados (cada um com sua sequência e economia),
// adiciona um novo, muda o gasto (valor e período) e remove.
export default function Vicios() {
  const { token, usuario } = useSessao();
  const { atualizarUsuario } = useAuth();
  const { ativoId, escolher } = useVicioAtivo();
  const catalogo = useCarregar(catalogoVicios.listar);
  const [versao, setVersao] = useState(0);
  const lista = useCarregar(() => acompanhamentos.listar(token, usuario.id));
  const [itens, setItens] = useState<Acompanhamento[] | null>(null);
  const atuais = itens ?? lista.dados;

  const [vicio, setVicio] = useState<string | null>(null);
  const [descricao, setDescricao] = useState("");
  const [gasto, setGasto] = useState(gastoInicial(null, 1));
  const [mensagem, setMensagem] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function recarregar() {
    setItens(await acompanhamentos.listar(token, usuario.id));
    setVersao(versao + 1);
  }

  async function adicionar() {
    const lido = lerGasto(gasto);
    if (!vicio) return setMensagem("Escolha o vício.");
    if (vicio === "OUTRO" && !descricao.trim()) return setMensagem("Descreva o vício escolhido em \"Outro\".");
    if ("erro" in lido) return setMensagem(lido.erro);
    setEnviando(true);
    setMensagem("");
    try {
      const novo = await acompanhamentos.criar(token, usuario.id, {
        vicio,
        descricao: vicio === "OUTRO" ? descricao.trim() : undefined,
        ...lido,
      });
      setVicio(null);
      setDescricao("");
      setGasto(gastoInicial(null, 1));
      escolher(novo.id);
      await recarregar();
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível adicionar.");
    } finally {
      setEnviando(false);
    }
  }

  async function remover(item: Acompanhamento) {
    setMensagem("");
    try {
      await acompanhamentos.excluir(token, usuario.id, item.id);
      if (ativoId === item.id) escolher(null);
      const restantes = await acompanhamentos.listar(token, usuario.id);
      setItens(restantes);
      // Se o principal saiu, o perfil passa a mostrar o novo principal.
      const principal = restantes.find((v) => v.principal);
      if (item.principal && principal) {
        atualizarUsuario({
          ...usuario,
          vicio: principal.vicio,
          vicioNome: principal.nome,
          gastoDiario: principal.gastoDiario,
          gastoValor: principal.gastoValor,
          gastoPeriodoDias: principal.gastoPeriodoDias,
        });
      }
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível remover.");
    }
  }

  async function salvarGasto(item: Acompanhamento, form: GastoForm) {
    const lido = lerGasto(form);
    if ("erro" in lido) return setMensagem(lido.erro);
    setMensagem("");
    try {
      const atualizado = await acompanhamentos.atualizar(token, usuario.id, item.id, {
        vicio: item.vicio,
        descricao: item.vicio === "OUTRO" ? item.nome : undefined,
        ...lido,
      });
      if (item.principal) {
        atualizarUsuario({ ...usuario, gastoDiario: atualizado.gastoDiario, gastoValor: atualizado.gastoValor, gastoPeriodoDias: atualizado.gastoPeriodoDias });
      }
      await recarregar();
    } catch (e) {
      setMensagem(e instanceof Error ? e.message : "Não foi possível salvar.");
    }
  }

  // Vícios do catálogo já acompanhados somem do seletor ("Outro" pode repetir).
  const usados = (atuais ?? []).map((v) => v.vicio).filter((c) => c !== "OUTRO");

  return (
    <Tela>
      <CabecalhoTela titulo="Meus vícios" voltar />
      <Text style={styles.intro}>Acompanhe mais de um vício ao mesmo tempo. Cada um tem sua sequência e sua economia.</Text>

      {!atuais && lista.carregando && <ActivityIndicator color={Colors.primaryLight} />}
      {lista.erro && <Text style={Global.erro}>{lista.erro}</Text>}
      {atuais?.map((item) => (
        <ItemVicio
          key={`${item.id}-${versao}`}
          item={item}
          ativo={item.id === ativoId || (ativoId === null && item.principal)}
          podeRemover={atuais.length > 1}
          onRemover={() => remover(item)}
          onGasto={(texto) => salvarGasto(item, texto)}
        />
      ))}

      <Text style={Global.secao}>Adicionar vício</Text>
      <VicioSelector
        titulo="Qual vício você quer acompanhar também?"
        opcoes={catalogo.dados ?? VICIOS_PADRAO}
        ocultar={usados}
        valor={vicio}
        descricao={descricao}
        onChange={setVicio}
        onDescricao={setDescricao}
      />
      <CampoGasto valor={gasto} onChange={setGasto} />
      <PrimaryButton titulo="Adicionar" icone="plus" onPress={adicionar} carregando={enviando} />
      {mensagem !== "" && <Text style={Global.erro}>{mensagem}</Text>}
    </Tela>
  );
}

type PropsItem = {
  item: Acompanhamento;
  ativo: boolean;
  podeRemover: boolean;
  onRemover: () => void;
  onGasto: (form: GastoForm) => void;
};

function ItemVicio({ item, ativo, podeRemover, onRemover, onGasto }: PropsItem) {
  // Remover apaga os registros do vício: pede um segundo toque para confirmar.
  const [confirmar, setConfirmar] = useState(false);
  const [editando, setEditando] = useState(false);
  const [gasto, setGasto] = useState(gastoInicial(item.gastoValor, item.gastoPeriodoDias));

  return (
    <Cartao style={[styles.item, ativo && styles.itemAtivo]}>
      <View style={styles.linha}>
        <Icone nome={ICONES[item.vicio] ?? "circle-outline"} tamanho={28} cor={ativo ? Colors.accent : Colors.primaryLight} />
        <View style={{ flex: 1 }}>
          <Text style={styles.nome}>
            {item.nome}
            {item.principal ? "  ·  principal" : ""}
          </Text>
          <Text style={styles.detalhe}>
            🔥 {item.resumo.sequenciaAtual} seguidos · {item.resumo.diasCumpridos} no total
            {item.resumo.economia != null ? ` · 💰 ${formatarMoeda(item.resumo.economia)}` : ""}
          </Text>
          {item.gastoValor != null && <Text style={styles.detalhe}>Gastava {descreverGasto(item.gastoValor, item.gastoPeriodoDias)}</Text>}
        </View>
        <TouchableOpacity onPress={() => setEditando(!editando)} accessibilityLabel={`Gasto com ${item.nome}`} hitSlop={8}>
          <Icone nome="cash-edit" tamanho={22} cor={Colors.textSecondary} />
        </TouchableOpacity>
        {podeRemover && (
          <TouchableOpacity onPress={() => (confirmar ? onRemover() : setConfirmar(true))} accessibilityLabel={`Remover ${item.nome}`} hitSlop={8}>
            <Icone nome={confirmar ? "delete-alert" : "delete-outline"} tamanho={22} cor={Colors.error} />
          </TouchableOpacity>
        )}
      </View>
      {confirmar && (
        <Text style={styles.aviso}>
          Toque de novo na lixeira para remover {item.nome} e os registros dele.{" "}
          <Text style={styles.link} onPress={() => setConfirmar(false)}>
            Cancelar
          </Text>
        </Text>
      )}
      {editando && (
        <View>
          <CampoGasto valor={gasto} onChange={setGasto} titulo="Quanto você gastava?" />
          <TouchableOpacity style={styles.salvar} onPress={() => onGasto(gasto)} accessibilityLabel="Salvar gasto">
            <Icone nome="check" tamanho={22} cor={Colors.text} />
            <Text style={styles.textoSalvar}>Salvar gasto</Text>
          </TouchableOpacity>
        </View>
      )}
    </Cartao>
  );
}

const styles = StyleSheet.create({
  intro: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, textAlign: "center", marginTop: -6, marginBottom: 14 },
  item: { gap: 8 },
  itemAtivo: { borderColor: Colors.accent, boxShadow: "0 0 16px rgba(34, 211, 238, 0.35)" },
  linha: { flexDirection: "row", alignItems: "center", gap: 12 },
  nome: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 15 },
  detalhe: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 2 },
  aviso: { color: Colors.error, fontFamily: Fontes.normal, fontSize: 12 },
  link: { color: Colors.accent, fontFamily: Fontes.media },
  salvar: {
    flexDirection: "row",
    gap: 6,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
  },
  textoSalvar: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 14 },
});
