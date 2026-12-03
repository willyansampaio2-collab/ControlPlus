import { useState } from "react";
import { ActivityIndicator, Text } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import CalendarioProgresso from "../../src/components/CalendarioProgresso";
import Cartao from "../../src/components/Cartao";
import Chips from "../../src/components/Chips";
import ItemLinhaTempo from "../../src/components/ItemLinhaTempo";
import Tela from "../../src/components/Tela";
import { useProgresso } from "../../src/hooks/useProgresso";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";
import { quando } from "../../src/utils/estatisticas";

type Filtro = "tudo" | "metas" | "conquistas" | "calendario";

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "tudo", rotulo: "Tudo" },
  { valor: "metas", rotulo: "Metas" },
  { valor: "conquistas", rotulo: "Conquistas" },
  // Além do modelo: mantém o calendário de progresso, que já existia.
  { valor: "calendario", rotulo: "Calendário" },
];

export default function History() {
  const { registros, gamificacao, erro, carregando } = useProgresso();
  const [filtro, setFiltro] = useState<Filtro>("tudo");

  const eventos = (gamificacao?.eventos ?? []).filter((e) =>
    filtro === "tudo" ? true : filtro === "conquistas" ? e.tipo === "conquista" : e.tipo !== "conquista",
  );

  return (
    <Tela>
      <CabecalhoTela titulo="Histórico" icone="calendar-month-outline" />
      <Chips opcoes={FILTROS} valor={filtro} onChange={setFiltro} />

      {carregando && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}

      {registros && filtro === "calendario" && <CalendarioProgresso registros={registros} />}

      {gamificacao && filtro !== "calendario" && (
        <Cartao style={{ paddingVertical: 4 }}>
          {eventos.length === 0 ? (
            <Text style={[Global.vazio, { marginVertical: 20 }]}>
              {filtro === "conquistas"
                ? "Nenhuma conquista ainda. A primeira vem com o primeiro registro!"
                : "Nenhum registro ainda. Registre seu primeiro dia na tela inicial."}
            </Text>
          ) : (
            eventos.map((evento) => <ItemLinhaTempo key={evento.chave} evento={evento} quando={quando(evento.data)} />)
          )}
        </Cartao>
      )}
    </Tela>
  );
}
