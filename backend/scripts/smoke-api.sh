#!/usr/bin/env bash
# Teste de fumaça da API rodando de verdade (PostgreSQL + Flyway):
# cadastro, login, registro do dia, resumo, troca de senha e acesso negado sem token.
# Uso: API=http://localhost:8080 ./backend/scripts/smoke-api.sh
set -euo pipefail
API="${API:-http://localhost:8080}"
EMAIL="fumaca-$(date +%s)@example.com"
HOJE="$(date +%F)"

falhar() { echo "FALHOU: $1"; exit 1; }
json() { curl -sS -H 'Content-Type: application/json' "$@"; }
status() { curl -sS -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' "$@"; }

# Espera a API subir (até 60 s).
for _ in $(seq 60); do curl -sf "$API/vicios" >/dev/null && break; sleep 1; done
curl -sf "$API/vicios" | grep -q CIGARRO || falhar "catálogo de vícios"

ID=$(json -X POST "$API/usuarios" \
  -d "{\"nome\":\"Fumaça\",\"email\":\"$EMAIL\",\"senha\":\"segredo1\",\"metaDias\":30,\"vicio\":\"CIGARRO\"}" \
  | sed -n 's/.*"id":\([0-9]*\).*/\1/p')
[ -n "$ID" ] || falhar "cadastro"

TOKEN=$(json -X POST "$API/auth/login" -d "{\"email\":\"$EMAIL\",\"senha\":\"segredo1\"}" \
  | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
[ -n "$TOKEN" ] || falhar "login"
AUT="Authorization: Bearer $TOKEN"

[ "$(status -H "$AUT" -X POST "$API/usuarios/$ID/progressos" -d "{\"data\":\"$HOJE\",\"metaCumprida\":true}")" = 201 ] \
  || falhar "registro do dia"
json -H "$AUT" "$API/usuarios/$ID/progressos/resumo" | grep -q '"diasCumpridos":1' || falhar "resumo"
[ "$(status -H "$AUT" -X PUT "$API/usuarios/$ID/senha" -d '{"senhaAtual":"segredo1","novaSenha":"novasenha"}')" = 204 ] \
  || falhar "troca de senha"
[ "$(status -X POST "$API/auth/login" -d "{\"email\":\"$EMAIL\",\"senha\":\"novasenha\"}")" = 200 ] || falhar "login com a nova senha"
[ "$(status "$API/usuarios/$ID")" = 401 ] || falhar "rota sem token deveria dar 401"

echo "API OK: cadastro, login, progresso, resumo, troca de senha e proteção por token."
