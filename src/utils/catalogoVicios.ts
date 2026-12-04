import type { NomeIcone } from "../components/Icone";
import type { VicioOpcao } from "../types/api";

// Ícone de cada código do catálogo da API (GET /vicios).
export const ICONES: Record<string, NomeIcone> = {
  CIGARRO: "smoking",
  ALCOOL: "glass-wine",
  APOSTAS: "dice-5-outline",
  REDES_SOCIAIS: "cellphone",
  JOGOS: "controller-classic-outline",
  ACUCAR: "candy-outline",
  OUTRO: "dots-horizontal",
};

// Cópia do catálogo da API (enum Vicio do backend). As telas mostram esta lista
// enquanto GET /vicios não responde: no plano gratuito do Render a API "dorme" e
// leva até um minuto para acordar, e o cadastro ficava sem as opções de vício.
// Quando a API responde, a lista dela substitui esta. Um teste garante que as duas são iguais.
export const VICIOS_PADRAO: VicioOpcao[] = [
  { codigo: "CIGARRO", nome: "Cigarro e nicotina" },
  { codigo: "ALCOOL", nome: "Álcool" },
  { codigo: "APOSTAS", nome: "Apostas" },
  { codigo: "REDES_SOCIAIS", nome: "Redes sociais" },
  { codigo: "JOGOS", nome: "Jogos eletrônicos" },
  { codigo: "ACUCAR", nome: "Açúcar e doces" },
  { codigo: "OUTRO", nome: "Outro" },
];
