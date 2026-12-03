import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import CalendarioProgresso from "../../src/components/CalendarioProgresso";
import Cartao from "../../src/components/Cartao";
import Header from "../../src/components/Header";
import Tela from "../../src/components/Tela";
import { useSessao } from "../../src/context/AuthContext";
import { useCarregar } from "../../src/hooks/useCarregar";
import { progressos } from "../../src/services/controlplus";
import { Colors } from "../../src/styles/colors";
import { Global } from "../../src/styles/global";
import { formatarData } from "../../src/utils/datas";

export default function History() {
  const { token, usuario } = useSessao();
  const { dados: registros, erro, carregando } = useCarregar(() => progressos.listar(token, usuario.id));

  return (
    <Tela>
      <Header titulo="Histórico" subtitulo="Acompanhe sua jornada" />

      {carregando && !registros && <ActivityIndicator color={Colors.primaryLight} />}
      {erro && <Text style={Global.erro}>{erro}</Text>}

      {registros && (
        <>
          <CalendarioProgresso registros={registros} />

          <Text style={Global.secao}>REGISTROS</Text>
          {registros.length === 0 && (
            <Text style={Global.vazio}>Nenhum registro ainda. Registre seu primeiro dia na tela inicial.</Text>
          )}
          {registros.map((item) => (
            <Cartao key={item.id} style={styles.item}>
              <View style={[styles.marca, { backgroundColor: item.metaCumprida ? Colors.success : Colors.error }]} />
              <View style={styles.textos}>
                <Text style={styles.titulo}>{item.metaCumprida ? "Dia sem recaída" : "Recaída registrada"}</Text>
                {item.observacoes ? <Text style={styles.obs}>{item.observacoes}</Text> : null}
                <Text style={styles.data}>{formatarData(item.data)}</Text>
              </View>
            </Cartao>
          ))}
        </>
      )}
    </Tela>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: "row", gap: 14, alignItems: "stretch" },
  marca: { width: 5, borderRadius: 3 },
  textos: { flex: 1 },
  titulo: { color: Colors.text, fontSize: 17, fontWeight: "600" },
  obs: { color: Colors.textSecondary, marginTop: 4, fontSize: 15 },
  data: { color: Colors.primaryLight, marginTop: 6, fontSize: 13 },
});
