import { Redirect, router } from "expo-router";
import Header from "../src/components/Header";
import PrimaryButton from "../src/components/PrimaryButton";
import Tela from "../src/components/Tela";
import { useAuth } from "../src/context/AuthContext";

// Tela de boas-vindas. Com sessão ativa, vai direto para a Home.
export default function Inicio() {
  const { sessao, carregandoSessao } = useAuth();
  if (sessao) return <Redirect href="/home" />;
  if (carregandoSessao) return <Tela centralizado>{null}</Tela>;

  return (
    <Tela centralizado>
      <Header logo titulo="Control+" subtitulo="Você no controle dos seus hábitos, um dia de cada vez." />
      <PrimaryButton titulo="Entrar" icone="log-in-outline" onPress={() => router.push("/login")} />
      <PrimaryButton titulo="Criar conta" variante="contorno" onPress={() => router.push("/register")} />
    </Tela>
  );
}
