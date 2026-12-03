import { Redirect, Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../../src/context/AuthContext";
import { Colors } from "../../src/styles/colors";

// Telas da conta fora das abas (configurações, registro do dia, edição...).
// Como as abas, só abrem com login. O grupo "(conta)" não aparece na URL.
export default function ContaLayout() {
  const { sessao, carregandoSessao } = useAuth();
  if (carregandoSessao) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: "center" }}>
        <ActivityIndicator color={Colors.primaryLight} />
      </View>
    );
  }
  if (!sessao) return <Redirect href="/login" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      <Stack.Screen name="registrar" options={{ presentation: "modal" }} />
      <Stack.Screen name="editar-perfil" options={{ presentation: "modal" }} />
      <Stack.Screen name="sos" options={{ presentation: "modal" }} />
      <Stack.Screen name="vicios" options={{ presentation: "modal" }} />
    </Stack>
  );
}
