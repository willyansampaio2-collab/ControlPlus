import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";

type Props = { ligado: boolean; onChange: (valor: boolean) => void; rotulo: string; desabilitado?: boolean };

// Interruptor no estilo do modelo (trilho magenta com brilho e bolinha branca).
// Feito à mão porque o Switch nativo não aceita brilho nem o mesmo visual no navegador.
export default function Interruptor({ ligado, onChange, rotulo, desabilitado = false }: Props) {
  return (
    <TouchableOpacity
      onPress={() => onChange(!ligado)}
      disabled={desabilitado}
      accessibilityRole="switch"
      accessibilityLabel={rotulo}
      accessibilityState={{ checked: ligado, disabled: desabilitado }}
      hitSlop={8}
      activeOpacity={0.8}
    >
      <View style={[styles.trilho, ligado ? styles.ligado : styles.desligado]}>
        <View style={[styles.bolinha, ligado && styles.bolinhaLigada]} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  trilho: { width: 50, height: 28, borderRadius: 14, padding: 3, justifyContent: "center" },
  ligado: { backgroundColor: Colors.magenta, boxShadow: "0 0 14px rgba(224, 64, 251, 0.75)" },
  desligado: { backgroundColor: "rgba(80, 72, 150, 0.6)" },
  bolinha: { width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.text },
  bolinhaLigada: { alignSelf: "flex-end" },
});
