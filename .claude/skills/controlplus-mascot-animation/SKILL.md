---
name: controlplus-mascot-animation
description: Implementação do Companheiro ControlPlus e suas animações happy, sad e neutral.
---

# ControlPlus Mascot Animation

## Missão
Implementar o Companheiro ControlPlus: robô amigável com identidade C+, acabamento escuro, roxo neon, magenta e ciano. Reage aos registros de forma acolhedora, nunca punitiva.

## Referência
Usar os assets aprovados pelo usuário. Preservar silhueta, proporções, visor, símbolo C+ e paleta. Não substituir por emoji ou personagem genérico.

## Estados
- `neutral`: navegação normal.
- `happy`: progresso salvo com sucesso.
- `sad`: recaída salva com sucesso.

O estado triste é temporário e não representa julgamento. Após a reação, retornar ao neutro.

## Fluxo obrigatório
1. Usuário confirma o registro.
2. Aplicação envia a operação à API.
3. API confirma o salvamento.
4. Aplicação identifica o tipo do evento.
5. Mascote apresenta o estado correspondente.
6. Ao fechar, retorna ao neutro.

Nunca animar antes da confirmação do backend. Evitar animações duplicadas por re-render, retry ou atualização da tela. Um registro não deve ser criado novamente para disparar a animação.

## Mensagens
Progresso:
- “Mais um passo na direção dos seus objetivos!”
- “Seu esforço está fazendo a diferença!”
- “Excelente! Continue no seu ritmo.”

Recaída:
- “Um momento difícil não apaga sua evolução.”
- “Você pode recomeçar. Vamos dar o próximo passo.”
- “Reconhecer o que aconteceu também faz parte da jornada.”

Não usar culpa, vergonha, ameaça ou pressão.

## Tecnologia
Avaliar compatibilidade com Expo SDK atual antes de escolher:
- Rive para animação interativa.
- Lottie para animações vetoriais.
- React Native Reanimated para transições.
- Assets renderizados com aparência 3D como alternativa leve.

Não chamar imagem estática de 3D animado. Documentar limitações reais.

## Componente
Criar componente reutilizável, por exemplo `ProgressMascotModal`, com tipo (`progress | relapse`), mensagem opcional, identificador único do evento quando disponível e callback de fechamento. Adaptar à arquitetura real; não acoplar o modal diretamente à API.

## UX e testes
Entrada/saída suaves, botão para continuar, suporte a redução de movimento, safe areas e telas pequenas. Fallback estático se a animação falhar. Testar sucesso, erro de API, fechamento, duplicidade, re-render e retorno ao neutro.
