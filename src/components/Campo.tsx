import { useState } from "react";
import { StyleSheet, TextInput, TextInputProps, TouchableOpacity, View } from "react-native";
import { Colors } from "../styles/colors";
import { Fontes } from "../styles/fontes";
import Icone, { NomeIcone } from "./Icone";

type Props = Omit<TextInputProps, "style"> & {
  icone: NomeIcone;
  senha?: boolean; // mostra o "olho" para exibir/ocultar
};

// Campo de formulário do modelo: ícone à esquerda e, em senhas, o botão do olho.
export default function Campo({ icone, senha = false, ...props }: Props) {
  const [oculto, setOculto] = useState(true);
  // Borda em destaque no campo em foco (substitui o contorno branco do navegador).
  const [foco, setFoco] = useState(false);
  return (
    <View style={[styles.caixa, foco && styles.caixaFoco]}>
      <Icone nome={icone} cor={Colors.textSecondary} tamanho={22} />
      <TextInput
        {...props}
        style={styles.entrada}
        onFocus={(e) => {
          setFoco(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFoco(false);
          props.onBlur?.(e);
        }}
        placeholderTextColor={Colors.textSecondary}
        secureTextEntry={senha && oculto}
        autoCapitalize={props.autoCapitalize ?? (senha ? "none" : "sentences")}
      />
      {senha && (
        <TouchableOpacity
          onPress={() => setOculto(!oculto)}
          hitSlop={10}
          accessibilityLabel={oculto ? "Mostrar senha" : "Ocultar senha"}
        >
          <Icone nome={oculto ? "eye-off-outline" : "eye-outline"} cor={Colors.textSecondary} tamanho={20} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(22, 16, 70, 0.75)",
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    paddingHorizontal: 16,
    minHeight: 56,
    marginBottom: 12,
  },
  caixaFoco: { borderColor: Colors.primaryLight, boxShadow: "0 0 12px rgba(168, 85, 247, 0.45)" },
  entrada: { flex: 1, minWidth: 0, color: Colors.text, fontFamily: Fontes.normal, fontSize: 15, paddingVertical: 14 },
});
