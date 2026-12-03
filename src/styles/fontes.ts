import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import { MaterialCommunityIcons } from "@expo/vector-icons";

// Fonte Poppins (Google Fonts), parecida com a do modelo.
// Carregada uma vez em app/_layout.tsx com useFonts(ArquivosDeFonte).
// Inclui a fonte dos ícones: carregada junto, os ícones aparecem já no HTML do build web.
export const ArquivosDeFonte = {
  ...MaterialCommunityIcons.font,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
};

export const Fontes = {
  normal: "Poppins_400Regular",
  media: "Poppins_500Medium",
  semi: "Poppins_600SemiBold",
  negrito: "Poppins_700Bold",
};
