import Constants from "expo-constants";
import { StyleSheet, Text, View } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Logo from "../../src/components/Logo";
import Tela from "../../src/components/Tela";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";

export default function Sobre() {
  const versao = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <Tela>
      <CabecalhoTela titulo="Sobre o ControlPlus" voltar />
      <View style={styles.topo}>
        <Logo tamanho={100} />
        <Text style={styles.lema}>FOQUE  ·  EVOLUA  ·  CONQUISTE</Text>
        <Text style={styles.versao}>Versão {versao}</Text>
      </View>
      <Cartao>
        <Text style={styles.texto}>
          O ControlPlus ajuda você a acompanhar, um dia de cada vez, a luta contra um vício ou hábito prejudicial:
          registre como foi o dia, acompanhe a sequência, desbloqueie conquistas e veja sua evolução.
        </Text>
      </Cartao>
      <Cartao>
        <Text style={styles.titulo}>Projeto acadêmico</Text>
        <Text style={styles.texto}>
          App em React Native (Expo) com API Java (Spring Boot) e banco PostgreSQL. Seus dados ficam na API do projeto e
          só você tem acesso a eles com o seu login.
        </Text>
      </Cartao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: "center", marginBottom: 20 },
  lema: { color: Colors.text, fontFamily: Fontes.media, fontSize: 11, letterSpacing: 2.5, marginTop: 10 },
  versao: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 12, marginTop: 6 },
  titulo: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 15, marginBottom: 6 },
  texto: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, lineHeight: 20 },
});
