import { StyleSheet, Text } from "react-native";
import CabecalhoTela from "../../src/components/CabecalhoTela";
import Cartao from "../../src/components/Cartao";
import Tela from "../../src/components/Tela";
import { Colors } from "../../src/styles/colors";
import { Fontes } from "../../src/styles/fontes";

const PERGUNTAS = [
  {
    pergunta: "Como registro o meu dia?",
    resposta: "Na tela Início, toque em \"Registrar progresso\" e escolha \"Consegui\" ou \"Recaída\". Cada dia só pode ser registrado uma vez.",
  },
  {
    pergunta: "Como funcionam XP e níveis?",
    resposta: "Dia sem recaída: +10 XP. Recaída registrada: +2 XP (ser sincero também conta). Cada conquista vale de 50 a 1000 XP, e concluir a meta vale 300. Juntando XP você sobe de nível: Iniciante, Determinado, Persistente, Focado, Guerreiro, Inabalável, Mestre do controle e Lenda.",
  },
  {
    pergunta: "Para que serve o botão SOS?",
    resposta: "Quando a vontade apertar, ele abre uma respiração guiada de 2 minutos e sugere distrações rápidas. A vontade costuma diminuir em poucos minutos.",
  },
  {
    pergunta: "O que conta como \"dias seguidos\"?",
    resposta: "Dias sem recaída em datas consecutivas. Uma recaída ou um dia sem registro recomeça a contagem.",
  },
  {
    pergunta: "Posso mudar o vício ou a meta?",
    resposta: "Sim. Em Configurações > Editar Perfil, ou no \"+\" da tela Minhas Metas.",
  },
  {
    pergunta: "Esqueci minha senha. E agora?",
    resposta: "A recuperação por e-mail ainda não existe. Se você estiver logado, troque a senha em Configurações > Alterar Senha.",
  },
  {
    pergunta: "Preciso de ajuda para parar.",
    resposta: "O ControlPlus é um apoio, não substitui acompanhamento profissional. No Brasil, o CVV atende 24h pelo 188, e o SUS oferece apoio nos CAPS AD.",
  },
];

export default function Ajuda() {
  return (
    <Tela>
      <CabecalhoTela titulo="Ajuda e Suporte" voltar />
      {PERGUNTAS.map((item) => (
        <Cartao key={item.pergunta}>
          <Text style={styles.pergunta}>{item.pergunta}</Text>
          <Text style={styles.resposta}>{item.resposta}</Text>
        </Cartao>
      ))}
    </Tela>
  );
}

const styles = StyleSheet.create({
  pergunta: { color: Colors.text, fontFamily: Fontes.semi, fontSize: 15, marginBottom: 6 },
  resposta: { color: Colors.textSecondary, fontFamily: Fontes.normal, fontSize: 13, lineHeight: 20 },
});
