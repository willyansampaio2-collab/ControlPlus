# API Control+ — trabalho acadêmico

Back-end em **Java 17, Spring Boot 3, Maven, JPA e PostgreSQL**.

## Para iniciar

1. Instale o JDK 17 ou superior e Maven.
2. Instale PostgreSQL e crie um banco chamado `controlplus`.
3. Configure as variáveis `DB_USER`, `DB_PASSWORD` e, se necessário, `DB_URL`. Os valores padrão estão em `src/main/resources/application.properties`.
4. No terminal, entre na pasta `backend` e execute `mvn spring-boot:run`.
5. A API estará em `http://localhost:8080`.

Este projeto foi feito para estudar Controller, Service, Repository, Entity, DTO, HTTP, persistência e segurança básica (login com JWT).

## Perfis de configuração

| Perfil | Quando usar | Como ativar |
|---|---|---|
| `dev` (padrão) | computador local | nada a fazer |
| `prod` | servidor | `SPRING_PROFILES_ACTIVE=prod` |
| `test` | `mvn test` (H2 em memória) | automático nos testes |

No `dev`, banco, CORS (`localhost:8081`) e segredo do JWT têm valores padrão. No `prod` nada tem padrão: defina `DB_URL`, `DB_USER`, `DB_PASSWORD`, `CORS_ORIGENS` e `JWT_SEGREDO` (32 caracteres ou mais), ou a API não inicia.

O esquema do banco é criado pelo Flyway (`src/main/resources/db/migration`). Bancos criados por versões antigas são reconhecidos automaticamente no perfil `dev`.

## Autenticação

Cadastre-se em `POST /usuarios` (com `senha` e o `vicio` escolhido no catálogo `GET /vicios`), entre em `POST /auth/login` e envie `Authorization: Bearer <token>` nas demais rotas. Cada usuário só acessa os próprios dados. Detalhes em [DEMONSTRACAO.md](DEMONSTRACAO.md).

A API ainda é um projeto acadêmico: não publique dados pessoais reais sem HTTPS e revisão de segurança.

## Progresso diário

CRUD em `/usuarios/{usuarioId}/progressos`, com data, meta cumprida e observações.
Resumo em `GET /usuarios/{usuarioId}/progressos/resumo`: dias cumpridos, sequência atual, melhor sequência, percentual da meta e economia.
O registro aceita também `humor` (OTIMO, BEM, NEUTRO, MAL, PESSIMO) e, em dia de recaída, `gatilho` (catálogo público em `GET /gatilhos`).

## Vários vícios e conquistas (migração V4)

- `/usuarios/{usuarioId}/acompanhamentos` (GET, POST, PUT, DELETE): os vícios acompanhados, cada um com início, gasto e resumo próprios. O gasto é `gastoValor` a cada `gastoPeriodoDias` dias (ex.: 120 a cada 7 = R$ 120 por semana; V5), e a economia é valor × dias sem recaída ÷ período. O campo antigo `gastoDiario` ainda é aceito (vale como período de 1 dia) e volta na resposta como a média por dia. O mais antigo é o principal, o mesmo vício do perfil.
- `acompanhamentoId` no registro diário escolhe o vício; sem ele, vale o principal. `?acompanhamento={id}` filtra a lista e o resumo.
- `GET /usuarios/{usuarioId}/conquistas`: catálogo de conquistas com o progresso do usuário. Ao registrar um dia, as que passam a valer são salvas no banco e voltam em `novasConquistas`.
- A V4 cria um acompanhamento para cada usuário existente com o vício que ele já tinha e move os registros para ele.
Consulte [o roteiro de demonstração](DEMONSTRACAO.md) para exemplos PowerShell, regras, endpoints e testes.
Execute `mvn test` para compilar e testar com banco descartável H2; a execução normal usa PostgreSQL.
