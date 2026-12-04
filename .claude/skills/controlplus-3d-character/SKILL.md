---
name: controlplus-3d-character
description: Direção de arte e pipeline técnico dos assets do mascote 3D C+.
---

# ControlPlus 3D Character

## Missão
Definir e preservar a direção de arte do mascote 3D do ControlPlus entre poses, expressões e animações.

## Identidade
- Robô guardião pequeno, amigável e reconhecível.
- Símbolo C+ integrado ao peito ou elemento central.
- Carcaça grafite/preta, acabamento metálico ou polímero premium.
- Luzes roxo neon e magenta, acentos ciano.
- Visor escuro com olhos e boca expressivos.
- Silhueta compacta e legível em telas pequenas.

## Poses
- Happy: postura aberta, sorriso digital e gesto de comemoração.
- Sad: cabeça inclinada, olhos tristes e postura recolhida, sem parecer assustador.
- Neutral: postura relaxada e expressão amigável.

Todas as poses devem parecer o mesmo personagem. Não mudar proporções, capacete, emblema, materiais ou paleta entre estados.

## Pipeline
Antes de converter ou adicionar assets:
1. Verificar ferramentas e formatos já usados.
2. Decidir entre Rive, Lottie, sprite sheet, vídeo com transparência ou modelo 3D em runtime.
3. Avaliar tamanho, memória, GPU e suporte multiplataforma.
4. Criar fallback para plataformas incompatíveis.

Formatos possíveis conforme a solução: GLB para 3D em runtime; RIV para Rive; JSON e imagens para Lottie; PNG/WebP ou sprite sheets para sequências renderizadas. Não escolher formato sem considerar o runtime real.

## Qualidade
- Transparência quando necessária.
- Enquadramento consistente e margem para braços, antenas e pés.
- Resolução adequada sem assets excessivamente grandes.
- Brilho controlado para preservar detalhes.
- Testar legibilidade em tamanhos reduzidos.

## Integridade
Usar a referência aprovada pelo usuário. Não alterar a marca C+ nem inserir textos no personagem. Documentar nome, estado, dimensões, formato, plataforma, dependências e limitações.

Nunca afirmar que existe modelo 3D quando há apenas imagem renderizada.
