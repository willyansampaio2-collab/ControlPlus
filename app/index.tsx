import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Logo from "../src/components/Logo";
import Tela from "../src/components/Tela";
import { useAuth } from "../src/context/AuthContext";
import { Colors } from "../src/styles/colors";
import { Fontes } from "../src/styles/fontes";

// Abertura: logo e slogan por um instante; depois vai para a Home (com sessão) ou para o Login.
export default function Abertura() {
  const { sessao, carregandoSessao } = useAuth();
  const [pronta, setPronta] = useState(false);

  useEffect(() => {
    const espera = setTimeout(() => setPronta(true), 1800);
    return () => clearTimeout(espera);
  }, []);

  if (pronta && !carregandoSessao) return <Redirect href={sessao ? "/home" : "/login"} />;

  return (
    <Tela fundo="forte" centralizado rolar={false}>
      <View style={styles.centro}>
        <Logo tamanho={170} />
        <Text style={styles.lema}>FOQUE  ·  EVOLUA  ·  CONQUISTE</Text>
      </View>
      <Text style={styles.frase}>
        Sua evolução diária,{"\n"}
        <Text style={styles.destaque}>mais perto de você.</Text>
      </Text>
      <View style={styles.indicador} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: "center", marginTop: 40 },
  lema: { color: Colors.text, fontFamily: Fontes.media, fontSize: 12, letterSpacing: 2.5, marginTop: 14 },
  frase: { color: Colors.text, fontFamily: Fontes.normal, fontSize: 19, textAlign: "center", marginTop: 70, lineHeight: 28 },
  destaque: { color: Colors.primaryLight, fontFamily: Fontes.semi },
  indicador: {
    width: 56,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 90,
    backgroundColor: Colors.magenta,
    boxShadow: "0 0 12px rgba(224, 64, 251, 0.9)",
  },
});
