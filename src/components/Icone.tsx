import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ComponentProps } from "react";

// Um único conjunto de ícones no app inteiro (Material Community Icons).
export type NomeIcone = ComponentProps<typeof MaterialCommunityIcons>["name"];

export default function Icone(props: { nome: NomeIcone; tamanho?: number; cor: string }) {
  return <MaterialCommunityIcons name={props.nome} size={props.tamanho ?? 22} color={props.cor} />;
}
