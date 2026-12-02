# Changelog do Fluxo desde a AV2

A AV2 foi apresentada com a versão de 23/10/2026 (PR #2). Cada item traz o motivo. "Validação" diz como foi conferido; só há validação com usuários onde está escrito.

## 01/12/2026 — Campos travados no iPhone (causa encontrada)
- **Senhas do cadastro e da redefinição sem a dica `newPassword`** (agora `textContentType="oneTimeCode"`, `autoComplete="off"`). *Por quê:* em vídeo do iPhone (iOS 26.3.1, Expo Go), depois do cadastro os campos ficam amarelos, o teclado da senha nem abre e as teclas são ignoradas no nome e no orçamento. É o problema conhecido do React Native com a nova arquitetura no iOS: a senha forte do iOS marca o campo, e o campo reaproveitado trava os seguintes ([react-native #53050](https://github.com/facebook/react-native/issues/53050)). *Validação:* fluxos e axe no navegador sem regressão; **teste no iPhone pendente**. Contrapartida: o cadastro deixa de oferecer a sugestão de senha forte do iOS.

## 30/11/2026 — Achados da avaliação cruzada (iOS)
- **Campos de formulário claros, com texto escuro** (`FormField`). *Por quê:* desligar o autopreenchimento não resolveu: no iPhone o fundo amarelo continuou em todos os campos, e com letra branca sobre amarelo o texto some. Com letra escura o texto fica legível mesmo no amarelo (contraste 16,3:1; borda de foco 3 px verde). *Validação:* axe 0 violações em 21 telas; captura com amarelo simulado; **teste no iPhone pendente**.
- **Autopreenchimento desligado** no nome de exibição, nos limites do orçamento e em valor/descrição da nova movimentação. *Por quê:* a avaliadora viu o iOS pintar esses campos de amarelo, com texto branco ilegível, e o nome parecer travado (severidade 3, achados 01 e 02). *Validação:* `tsc` sem erros; **teste no iPhone pendente**.

## 27/11/2026 — Acessibilidade (rodada AV3)
- **Termos no cadastro:** link separado do checkbox. *Por quê:* controle interativo dentro de outro (axe `nested-interactive`, WCAG 4.1.2). *Validação:* axe, 0 violações.
- **Tela de categoria:** `aria-checked` nas opções. *Por quê:* opções de rádio sem estado para leitores de tela. *Validação:* axe.
- **Zoom 200%:** título menor abaixo de 300 px e identidade do Perfil quebrando linha. *Por quê:* palavras e nome quebravam no meio. *Validação:* captura em 195 px, sem rolagem horizontal.
- **Antes:** itens de lista e chips com nome acessível sem o texto visível (24 achados de axe). **Depois:** 0 em 21 estados de tela, com `aria-checked`, rótulos que começam pelo texto visível, `role=alert` nos erros e página 404 amigável.

## 26–27/11/2026 — Privacidade (LGPD)
- **Tela de termos de uso e política de privacidade** e **exclusão de conta** no Perfil, com confirmação da senha e do ato. *Por quê:* dados financeiros pessoais exigem transparência e controle do titular.

## 23–24/11/2026 — Integração com o backend
- **API online:** cliente HTTP com token, tempo limite e mensagens de erro; autenticação, transações, orçamento e localização gravados no servidor; token no armazenamento seguro. *Por quê:* dados saem da memória do aparelho e passam a persistir.
- **Redefinição de senha** por código enviado por e-mail. *Por quê:* recuperar acesso sem suporte manual.
- **Senha com mínimo alinhado ao servidor** e remoção dos dados de exemplo. *Por quê:* regras iguais no app e no backend; usuário novo vê estados vazios reais.
- **Expo atualizado** e variáveis de ambiente fora do repositório. *Por quê:* manutenção e segurança.

## 16/11/2026 — Orçamento mais fácil de achar
- **Aba "Orçamento"** na navegação. *Por quê:* achado U-02 (P1 não encontrou o orçamento na T5). *Validação:* inspeção; reteste com usuário pendente.

## 21–23/10/2026 — Base da AV2
- Aviso de sucesso/erro anunciado (✓/✕), botões com carregamento, exclusão com confirmação, cadastro e edição de orçamento, contrastes corrigidos, foco visível e alvos de 44 px. Detalhes e severidades em [matriz-iteracao.md](matriz-iteracao.md) e [avaliacao-heuristica.md](avaliacao-heuristica.md).
