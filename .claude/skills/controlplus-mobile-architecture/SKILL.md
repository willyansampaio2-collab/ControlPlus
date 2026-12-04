---
name: controlplus-mobile-architecture
description: Arquitetura React Native, Expo e Expo Router do ControlPlus.
---

# ControlPlus Mobile Architecture

## Missão
Manter a arquitetura mobile do ControlPlus modular, tipada, acessível e compatível com Android, iOS e Expo Web.

## Antes de alterar
1. Inspecione package.json, app.json/app.config, estrutura de rotas, componentes, hooks, serviços e configuração da API.
2. Confirme as versões reais de Expo SDK, React Native, Expo Router e bibliotecas.
3. Localize os fluxos atuais de autenticação, progresso, recaída, histórico e estatísticas.
4. Consulte a documentação do projeto no controlplus-vault, se disponível.
5. Não presuma que descrições antigas correspondem ao código atual.

## Princípios
- Respeitar a arquitetura existente; evitar reestruturações desnecessárias.
- Separar apresentação, regras de negócio e comunicação com API.
- Reutilizar contratos e endpoints existentes; nunca inventar rotas ou campos.
- Usar TypeScript com tipos explícitos para props, eventos e respostas.
- Tratar loading, erro, sucesso, vazio e indisponibilidade de rede.
- Evitar dependências novas sem justificativa.
- Preservar isolamento de dados por usuário e autorização no backend.
- Não remover funcionalidades existentes para simplificar uma implementação.

## Expo
- Conferir compatibilidade com a versão instalada do SDK.
- Preferir `npx expo install` para dependências nativas compatíveis.
- Não remover Expo, Expo Router nem alterar builds sem autorização.
- Distinguir Expo Go, Development Build, produção e PWA.
- Não declarar suporte multiplataforma sem testar ou documentar limitações.

## Qualidade
Executar TypeScript, lint e testes disponíveis. Verificar navegação, safe areas, teclado, telas pequenas e estados de rede. Relatar testes executados, limitações e riscos.

## Restrições
Não fazer merge de PR. Não alterar banco, contratos ou autenticação sem avaliar impacto e explicar a necessidade. Não inserir dados fictícios em produção.
