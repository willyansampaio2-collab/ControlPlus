import { Image, StyleSheet, Text, View } from "react-native";
import { Colors } from "../styles/colors";

type Props = {
  titulo: string;
  subtitulo?: string;
  logo?: boolean;
};

// Cabeçalho padrão das telas: logo opcional, título em destaque e subtítulo.
export default function Header({ titulo, subtitulo, logo = false }: Props) {
  return (
    <View style={styles.container}>
      {logo && <Image source={require("../../assets/images/logo.png")} style={styles.logo} />}
      <Text style={styles.titulo}>{titulo}</Text>
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: "center", marginTop: 8, marginBottom: 24 },
  logo: { width: 56, height: 56, marginBottom: 12 },
  titulo: { color: Colors.text, fontSize: 28, fontWeight: "700", textAlign: "center" },
  subtitulo: { color: Colors.textSecondary, fontSize: 16, textAlign: "center", marginTop: 6 },
});
