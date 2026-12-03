# Control+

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
app/              telas (rotas do Expo Router)
src/components/   componentes reutilizáveis
src/styles/       cores e estilos
assets/images/    imagens
backend/          API Spring Boot (ver backend/README.md)
```

## Integrantes

- Integrante 1 — Integração e Arquitetura
- Integrante 2 — Login e Cadastro
- Integrante 3 — Firebase
- Willyan Sampaio — Dashboard/Home
- Integrante 5 — Histórico
- Integrante 6 — Perfil e Estatísticas
- Integrante 7 — Testes e Documentação

## Como executar

**App:** na pasta raiz, `npm install` e depois `npm start`.

**API:** veja [backend/README.md](backend/README.md) (precisa de JDK 17, Maven e PostgreSQL).

## Verificações

- App: `npm run lint` e `npx tsc --noEmit`
- API: `cd backend && mvn test`

## Objetivo

Auxiliar usuários no acompanhamento de hábitos e vícios através de métricas, histórico, estatísticas e metas personalizadas.
