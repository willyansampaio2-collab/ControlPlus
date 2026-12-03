import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform, View } from "react-native";
import { AuthProvider } from "../src/context/AuthContext";
import { VicioAtivoProvider } from "../src/context/VicioAtivoContext";
import { Colors } from "../src/styles/colors";
import { ArquivosDeFonte } from "../src/styles/fontes";

// Layout raiz: carrega a fonte Poppins e disponibiliza a sessão (AuthProvider) para todas as telas.
export default function Layout() {
  const [fontesProntas, erroFontes] = useFonts(ArquivosDeFonte);
  // No celular espera a fonte para o texto não "pular"; se ela falhar, segue com a do sistema.
  // No navegador o build estático já inclui a fonte no HTML, e esperar causaria diferença
  // entre o HTML gerado e a primeira renderização (erro de hidratação do React).
  if (Platform.OS !== "web" && !fontesProntas && !erroFontes) return <View style={{ flex: 1, backgroundColor: Colors.background }} />;

  return (
    <AuthProvider>
      <VicioAtivoProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "fade",
            contentStyle: { backgroundColor: Colors.background },
          }}
        />
      </VicioAtivoProvider>
    </AuthProvider>
  );
}
