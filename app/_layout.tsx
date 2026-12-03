import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/context/AuthContext";
import { Colors } from "../src/styles/colors";

// Layout raiz: disponibiliza a sessão (AuthProvider) para todas as telas.
export default function Layout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="registrar" options={{ presentation: "modal" }} />
        <Stack.Screen name="editar-perfil" options={{ presentation: "modal" }} />
      </Stack>
    </AuthProvider>
  );
}
