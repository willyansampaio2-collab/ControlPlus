# ControlPlus

Aplicativo mobile desenvolvido em React Native com Expo, com API Java Spring Boot e PostgreSQL, para monitoramento e controle de hábitos e vícios.

## Tecnologias

| Parte | Pasta | Tecnologias |
|---|---|---|
| App mobile | raiz (`app/`, `src/`) | React Native 0.81, Expo SDK 54, Expo Router 6, TypeScript 5.9 |
| API | `backend/` | Java 17, Spring Boot 3.5, Spring Data JPA, Bean Validation, Maven |
| Banco de dados | — | PostgreSQL (testes usam H2 em modo PostgreSQL) |

O projeto usa a API Java com PostgreSQL como back-end. O Firebase, citado em versões anteriores deste README, não chegou a ser usado e foi removido das dependências.

## Estrutura do Projeto

```
app/              telas (rotas do Expo Router); app/(tabs) são as abas e app/(conta) as telas da conta, ambas só com login
src/components/   componentes visuais do tema neon (Tela, Campo, Cartao, PrimaryButton, AnelProgresso, GraficoLinha, Chips, BarraAbas...)
src/context/      sessão do usuário (AuthContext)
src/hooks/        useCarregar (busca dados ao abrir a tela), useProgresso (resumo, registros, pontos) e useReduzirMovimento
src/mascote/      Companheiro ControlPlus: estados, mensagens, poses e personagem animado
src/services/     comunicação com a API (único lugar que usa fetch)
src/types/        tipos dos dados da API
src/utils/        validação, datas, calendário, pontos/conquistas (gamificacao) e estatísticas por período
src/styles/       cores, degradês, fonte Poppins e estilos de texto
src/__tests__/    testes do app (Jest)
assets/images/    imagens e ícones do app (poses do mascote em assets/images/mascote)
docs/             documentação técnica (ex.: companheiro-controlplus.md)
public/           arquivos do PWA (manifesto, ícones, service worker)
backend/          API Spring Boot (ver backend/README.md)
```

## Publicação

App no GitHub Pages, API no Render e banco no Neon, todos no plano gratuito. Passo a passo em [PUBLICACAO.md](PUBLICACAO.md).

## Integração contínua

Todo PR roda `.github/workflows/ci.yml`: no app, tipos (TypeScript), lint, testes (Jest) e build web;
na API, os testes do Maven e um teste de fumaça com PostgreSQL de verdade (`backend/scripts/smoke-api.sh`).

## Pontos e conquistas

Calculados no app a partir dos registros diários (`src/utils/gamificacao.ts`), sem tabela no banco:
dia sem recaída +10, recaída registrada +2, conquista desbloqueada +50, meta concluída +100.
Conquistas: primeiro registro, 3/7/14/30 dias seguidos e 10 dias sem recaída no total.

## Companheiro ControlPlus

Robô C+ que comemora quando o usuário registra um dia sem recaída e acolhe quando registra uma recaída,
sempre depois de a API confirmar o registro. Usa imagens renderizadas com animação em `Animated`
(não é um modelo 3D) e respeita "reduzir movimento". Detalhes em [docs/companheiro-controlplus.md](docs/companheiro-controlplus.md).

## Skills do Claude Code

A pasta `.claude/skills/` guarda cinco Skills com as regras do projeto para o Claude Code: arquitetura mobile, mascote animado, personagem 3D, gamificação ética e UI/UX neon. Elas são só instruções (não instalam bibliotecas) e são carregadas quando uma sessão do Claude Code abre o repositório.

## Integrantes

- Integrante 1 — Integração e Arquitetura
- Integrante 2 — Login e Cadastro
- Integrante 3 — Firebase
- Willyan Sampaio — Dashboard/Home
- Integrante 5 — Histórico
- Integrante 6 — Perfil e Estatísticas
- Integrante 7 — Testes e Documentação

## Como executar

1. **API:** veja [backend/README.md](backend/README.md) (precisa de JDK 17, Maven e PostgreSQL). Ela roda em `http://localhost:8080`.
2. **App:** na pasta raiz, `npm install` e depois `npm start`.
   - No navegador (`w` no terminal do Expo), o app usa `http://localhost:8080`.
   - No celular com Expo Go, o app usa o IP do computador que roda o Expo, na porta 8080. Celular e computador precisam estar na mesma rede Wi-Fi.
   - Para outro endereço, crie `.env.local` a partir de `.env.example`.

O app abre na tela inicial; crie uma conta (vício que quer controlar, nome, e-mail, senha e meta em dias) e registre o progresso de cada dia. O Histórico mostra um calendário do mês (verde = sem recaída, vermelho = recaída). A sessão fica salva no aparelho até o token expirar (2 horas).

### PWA (instalar pelo navegador)

1. Gere a versão web: `npx expo export -p web` (cria a pasta `dist/`).
2. Publique `dist/` em qualquer servidor de arquivos estáticos com **HTTPS** (o navegador só instala PWA em HTTPS ou em `localhost`). Para testar localmente: `npx serve dist -l 8081`.
3. A API precisa aceitar a origem do PWA: rode-a com `CORS_ORIGENS=https://seu-endereco` (no perfil `dev`, `http://localhost:8081` já é aceito).
4. Abra o endereço no Chrome (Android/computador) e use "Instalar app", ou no Safari (iPhone) use "Adicionar à Tela de Início".

O manifesto está em `public/manifest.json`, os ícones em `public/icons/` e o service worker em `public/sw.js` (guarda só os arquivos do app, nunca dados da API).

## Verificações

- App: `npm run lint`, `npx tsc --noEmit` e `npm test`
- API: `cd backend && mvn test`

## Objetivo

Auxiliar usuários no acompanhamento de hábitos e vícios através de métricas, histórico, estatísticas e metas personalizadas.
