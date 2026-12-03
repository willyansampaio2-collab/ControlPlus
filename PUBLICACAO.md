# Publicação gratuita (para a apresentação)

Tudo em planos gratuitos, sem cartão de crédito:

| Parte | Onde | Endereço |
|---|---|---|
| App (PWA) | GitHub Pages | `https://willyansampaio2-collab.github.io/ControlPlus/` |
| API Java | Render (plano free, Docker) | `https://controlplus-api.onrender.com` (o nome final aparece no painel) |
| Banco PostgreSQL | Neon (plano free) | informado ao Render pela variável `DATABASE_URL` |

## 1. Banco no Neon
1. Crie a conta em https://neon.com (pode entrar com o GitHub).
2. Crie um projeto `controlplus`, região **AWS US East 1 (N. Virginia)**, PostgreSQL 16 ou mais novo.
3. Em **Connect**, copie a *connection string* (começa com `postgresql://`). As tabelas são criadas pela própria API (Flyway) na primeira vez que ela sobe.

## 2. API no Render
1. Crie a conta em https://render.com entrando com o GitHub e autorize o acesso ao repositório `ControlPlus`.
2. **New > Blueprint**, escolha o repositório. O Render lê o `render.yaml`.
3. Quando pedir `DATABASE_URL`, cole a connection string do Neon. Confirme.
4. Espere o primeiro deploy (alguns minutos). Teste abrindo `https://<nome>.onrender.com/vicios`.

## 3. App no GitHub Pages
1. No repositório: **Settings > Pages > Source: GitHub Actions**.
2. **Settings > Secrets and variables > Actions > Variables**: crie `API_URL` com o endereço da API (sem barra no final).
3. Em **Actions > Publicar PWA > Run workflow** (depois, todo push na `main` publica sozinho).

## No dia da apresentação
- O plano free do Render **desliga a API depois de 15 minutos sem uso**; o primeiro acesso depois disso leva cerca de 1 minuto. Abra o app uns **3 minutos antes** e faça login para "acordar" a API.
- O Neon também hiberna o banco sem uso, mas volta em menos de 1 segundo.
- No celular, abra o endereço do app e use "Adicionar à tela inicial" para instalar o PWA.
