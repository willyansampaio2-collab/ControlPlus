import { Redirect, Tabs } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import BarraAbas from "../../src/components/BarraAbas";
import { useAuth } from "../../src/context/AuthContext";
import { Colors } from "../../src/styles/colors";

// Abas do app. Só abrem com login: sem sessão, volta para a tela de login.
// O grupo "(tabs)" não aparece na URL: as rotas são /home, /history, /metas, /stats e /profile.
export default function TabsLayout() {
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
    <Tabs
      tabBar={(props) => <BarraAbas {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Colors.background } }}
    >
      <Tabs.Screen name="home" options={{ title: "Início" }} />
      <Tabs.Screen name="history" options={{ title: "Histórico" }} />
      <Tabs.Screen name="metas" options={{ title: "Metas" }} />
      <Tabs.Screen name="stats" options={{ title: "Estatísticas" }} />
      <Tabs.Screen name="profile" options={{ title: "Perfil" }} />
    </Tabs>
  );
}
