import { Platform } from "react-native";

// O driver nativo de animação não existe no navegador; lá o Animated roda em JS.
export const DRIVER_NATIVO = Platform.OS !== "web";
