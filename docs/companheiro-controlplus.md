# Companheiro ControlPlus (mascote C+)

Robô do ControlPlus que reage ao registro do dia: comemora quando o usuário registra
um dia sem recaída e acolhe quando ele registra uma recaída. Segue as Skills
`controlplus-mascot-animation` e `controlplus-3d-character` (`.claude/skills/`).

## Estados

| Estado    | Quando aparece                                  | Pose (asset)                    | Animação |
|-----------|--------------------------------------------------|---------------------------------|----------|
| `neutral` | navegação normal (banner da tela inicial)        | `companheiro-neutro.webp`       | flutua devagar, gira de leve em perspectiva |
| `happy`   | progresso **confirmado pela API**                | `companheiro-feliz.webp`        | pulinhos com "achatar e esticar", halo ciano, faíscas, confete |
| `sad`     | recaída **confirmada pela API**                  | `companheiro-triste.webp`       | entra afundando, inclina a cabeça, "respira", luz roxa suave |

O estado triste é temporário: ao tocar em **Continuar** o modal sai com uma transição
suave, o estado volta a `neutral` e o app retorna à tela anterior (como já fazia).

## Fluxo (app/(conta)/registrar.tsx)

1. Usuário escolhe "Consegui" ou "Recaída", humor, gatilho e observações.
2. `progressos.criar` faz `POST /usuarios/{id}/progressos` (sem mudança na API).
3. **Só depois da resposta de sucesso** a tela calcula a recompensa (como antes) e
   despacha `registroConfirmado` para a máquina de estados do mascote.
4. `ProgressMascotModal` mostra a pose, a mensagem contextual e o resumo de XP.
5. Erro da API (500, rede, 409 "já registrou hoje") cai no `catch`: aparece só a
   mensagem de erro de sempre, sem mascote e sem comemoração.

O mascote não cria, altera nem duplica registros. O histórico e as estatísticas
continuam vindo só do que a API salvou.

## Arquitetura

```
src/mascote/
  tipos.ts               EstadoMascote, TipoEventoMascote, ContextoRegistro
  reacao.ts              máquina de estados pura (neutral → happy/sad → neutral), evita reação duplicada
  mensagens.ts           escolha da mensagem pelo contexto do registro (sem culpa ou julgamento)
  assets.ts              poses e descrições para leitores de tela
  CompanheiroAnimado.tsx personagem animado (reutilizável em qualquer tela)
src/components/
  ProgressMascotModal.tsx  modal com vidro escuro, mascote, mensagem, conteúdo extra e "Continuar"
  ResumoRecompensa.tsx     XP, conquistas e nível (era o ModalRecompensa)
src/hooks/useReduzirMovimento.ts  preferência "reduzir movimento" do sistema/navegador
scripts/mascote/gerar_poses.py    recorte e geração das poses a partir da arte de referência
```

API do componente:

```tsx
<ProgressMascotModal type="progress" context={{ progressoId, sequencia }} onClose={...}>
  <ResumoRecompensa recompensa={recompensa} />
</ProgressMascotModal>
```

`type` é `progress` ou `relapse`; `message` (opcional) substitui a mensagem automática;
`celebrate` liga o confete. O componente não fala com a API.

### Mensagens contextuais

Usam só dados que o app já tem (resposta da API + histórico carregado):

- Progresso: meta concluída (conquista `META_CONCLUIDA`) → primeiro registro → subiu de
  nível → `N dias seguidos` (a partir de 2) → frase variada pelo id do registro.
- Recaída: humor "Mal"/"Péssimo" → já tinha sequência ("os dias que você já conquistou
  continuam contando", verdadeiro porque o total de dias cumpridos não muda) → frase variada.

A variação usa o id do registro, então a frase não muda a cada renderização.
Um teste garante que nenhuma frase de recaída contém palavras de culpa ou punição.

### Persistência e segurança

Nenhuma tabela, coluna ou endpoint novo. O estado visual do mascote vive só na memória
da tela e não é tratado como histórico. Os dados usados são os do próprio usuário
logado, que a API já isola por token.

## Escolha da tecnologia

| Opção | Situação no projeto | Decisão |
|-------|---------------------|---------|
| Rive | precisaria de `rive-react-native` (módulo nativo, exige build de desenvolvimento, não roda no Expo Go) e de um arquivo `.riv` com o personagem animado, que não existe | não usar agora |
| Lottie | precisaria de `lottie-react-native` e de uma animação vetorial; o personagem é uma renderização 3D com brilho, que perderia a aparência em vetor | não usar |
| Modelo 3D (GLB + three.js) | não existe modelo do personagem; seria pesado em celulares simples | não usar |
| Reanimated | instalado, mas o app inteiro usa `Animated`; trocar só aqui misturaria dois sistemas | não usar agora |
| **Assets renderizados + `Animated`** | arte aprovada pelo usuário, sem dependência nova, roda igual em Android, iOS e web | **escolhido** |

As poses são WebP com transparência (434 x 551 px, cerca de 50 KB cada), carregadas
com `expo-image` (já instalado). As animações usam o driver nativo no celular.

### Limitações (documentadas de propósito)

- **Não é um modelo 3D.** São imagens renderizadas com aparência 3D. A profundidade
  vem de camadas animadas: halo de luz, sombra no chão que encolhe no pulo, giro em
  perspectiva (`rotateY`) e partículas. O robô não muda de pose durante a animação.
- **A pose neutra foi derivada da feliz**: a arte de referência só tinha triste e
  feliz. O script apaga os olhos fechados do visor e desenha olhos abertos; o braço
  levantado passa a ser lido como um aceno. Quando houver arte neutra oficial, basta
  trocar `assets/images/mascote/companheiro-neutro.webp`.
- O desfoque do fundo (glassmorphism) é real só no navegador (`backdrop-filter`). No
  Android/iOS o efeito vem do fundo e do cartão translúcidos, sem instalar `expo-blur`.

## Acessibilidade e responsividade

- "Reduzir movimento" (Android, iOS e `prefers-reduced-motion` no navegador): sem
  loops, sem faíscas, sem confete; só um fade curto e a pose parada.
- O personagem mede no máximo 30% da altura e 55% da largura da tela (mínimo 110 pt).
- O conteúdo do cartão rola, e o botão **Continuar** fica sempre visível, inclusive
  em 320 x 568 e com o celular deitado.
- O botão voltar do Android fecha o modal. Toque duplo em "Continuar" não fecha duas vezes.
- Imagem com descrição para leitor de tela; mensagem anunciada (`accessibilityLiveRegion`).
- Texto branco/lilás sobre fundo escuro, como no resto do tema neon.
- Se a imagem não carregar, aparece um ícone de robô no lugar (fallback).

## Testes

- `src/__tests__/mascote.test.ts`: máquina de estados (feliz, triste, volta ao neutro,
  sem duplicar, sem trocar reação aberta) e mensagens (contexto, estabilidade, nada
  inventado, nada de culpa).
- Verificação no build web com a API simulada (Playwright): progresso, recaída, erro
  500, falha de rede, 409 duplicado, fechar o modal, toque duplo, reduzir movimento,
  tela pequena e paisagem. Em todos os casos houve exatamente um `POST`.

## Próximos passos possíveis (não implementados)

`TipoEventoMascote` e `EstadoMascote` aceitam novos valores sem mudar o modal:
evolução do mascote por consistência, expressões desbloqueáveis, comemoração de meta
e conquistas, níveis do personagem e minigame. Para cada nova expressão: um asset em
`assets.ts`, um visual em `CompanheiroAnimado.tsx` e mensagens em `mensagens.ts`.
