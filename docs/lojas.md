# Perguntados DBV — fichas das lojas (Google Play e App Store)

Textos prontos para colar nos consoles, rascunhos de classificação etária e
privacidade, e checklist de primeira publicação. Preparado em 23/12/2026.

> **Antes de usar:** troque todos os marcadores `[A CONFIRMAR: …]` pelos dados
> reais. Nenhum e-mail, conta ou identificador foi inventado neste documento.
> As decisões marcadas com **⚠️ DECISÃO DA SLOAN** precisam da confirmação dela
> antes do envio para revisão.

## 0. Resumo do app (base de todos os textos)

- Jogo de perguntas educativo do **Clube de Desbravadores Fonseca** (Igreja
  Adventista do Sétimo Dia), feito para incentivar os desbravadores a aprender
  o conteúdo do clube.
- **236 desafios**: classes de desbravadores, Bíblia e ideais, bandeiras,
  Campori (provas e Cross), nós (com foto) e uniforme de encaixar peças.
- Partidas individuais (5/10/20/30 perguntas ou modo infinito), **ranking por
  jogador e por unidade** e **duelos ao vivo** entre membros (código de 6
  números ou QR Code).
- O jogador escolhe **unidade + primeiro nome** numa lista fechada do clube,
  **sem conta e sem senha**; também dá para jogar como **Visitante** (pontos
  de visitante não entram no ranking compartilhado).
- O jogo vai **embutido no app e funciona offline**; internet só é usada para
  sincronizar o ranking e para os duelos (`/api/`).
- **Sem anúncios, sem compras no app, sem rastreamento.**
- Site: https://perguntados-dbv-dsa.pages.dev/

## 1. Ficha comum

| Campo | Valor |
|---|---|
| Nome do app (Play e Apple, máx. 30 caracteres) | `Perguntados DBV` (15) |
| Subtítulo (Apple, máx. 30) | `Quiz dos Desbravadores` (22) |
| Descrição curta (Play, máx. 80) | `Quiz dos Desbravadores: classes, Bíblia, nós, bandeiras, Campori e duelos!` (74) |
| Texto promocional (Apple, máx. 170, opcional) | `236 desafios para estudar brincando: classes, Bíblia e ideais, bandeiras, Campori, nós e uniforme. Ranking do clube e duelos ao vivo, sem anúncios e sem compras.` (161) |
| Palavras-chave (Apple, máx. 100, sem espaços) | `desbravadores,dbv,quiz,perguntas,clube,biblia,campori,nos,uniforme,bandeiras,classes,adventista` (95) |
| Idioma principal | Português (Brasil) |
| Preço | Grátis |
| URL de suporte | https://perguntados-dbv-dsa.pages.dev/ |
| URL de privacidade | https://perguntados-dbv-dsa.pages.dev/privacidade.html |
| URL de marketing (Apple, opcional) | https://perguntados-dbv-dsa.pages.dev/ |
| E-mail de contato (Play: público na ficha; Apple: suporte) | `[A CONFIRMAR: e-mail de contato]` |
| Desenvolvedor / vendedor exibido | `[A CONFIRMAR: nome que aparece nas lojas — pessoa física ou clube]` |

### Categoria recomendada

- **Apple:** primária **Educação**; secundária **Jogos** (subcategoria
  **Trivia**, se o console pedir).
- **Play:** **Educação** (tipo “app”, não “jogo”), com tags de quiz/trivia se
  o console oferecer.

Justificativa: a mecânica é de quiz (Trivia), mas o objetivo declarado — e o
uso real — é aprendizagem do conteúdo dos Desbravadores, sem monetização,
feito para um clube fechado. “Educação” comunica isso de imediato para pais,
responsáveis e revisores, e combina com a classificação e a privacidade
declaradas abaixo. Descoberta por busca de quiz genérico não é meta do app.
⚠️ **DECISÃO DA SLOAN:** se um dia a meta virar alcançar outros clubes pela
busca da loja, vale reavaliar para Jogos/Trivia no Play **antes** da primeira
publicação (mudar o tipo app↔jogo depois é mais chato do que escolher agora).

### Descrição longa (Play máx. 4.000; Apple máx. 4.000) — pronta para colar

```text
Perguntados DBV é o jogo de perguntas do Clube de Desbravadores Fonseca, feito para os desbravadores aprenderem o conteúdo do clube brincando.

São 236 desafios para estudar e se divertir:
• Classes de desbravadores
• Bíblia e ideais
• Bandeiras
• Campori: provas e Cross
• Nós, com foto para reconhecer cada um
• Uniforme de encaixar as peças no lugar certo

Como funciona:
1. Escolha sua unidade e seu nome na lista do clube — sem conta e sem senha. Quem não é do clube pode jogar como visitante.
2. Monte sua partida: 5, 10, 20 ou 30 perguntas, ou o modo infinito.
3. Responda, some pontos e acompanhe o ranking por jogador e por unidade. Os pontos acompanham seu nome em qualquer celular.
4. Desafie um amigo para um duelo ao vivo, com as mesmas perguntas para os dois, usando código ou QR Code.

O jogo funciona offline: as perguntas vão dentro do aplicativo. A internet só é usada para sincronizar o ranking do clube e para os duelos.

Sem anúncios. Sem compras dentro do aplicativo. Sem rastreamento.

Feito pelo Clube de Desbravadores Fonseca para incentivar cada desbravador a estudar, vencer cada dia e chegar preparado ao Campori.
```

### Novidades da versão (primeira publicação)

```text
Primeira versão do Perguntados DBV: 236 desafios de classes, Bíblia e ideais, bandeiras, Campori, nós e uniforme, com ranking do clube e duelos ao vivo.
```

## 2. Notas para os revisores

### 2.1 Google Play — “Acesso ao app” / instruções para a revisão

Cole nas instruções de acesso (não há login; deixe usuário/senha em branco se
o console permitir, ou repita o texto abaixo):

```text
O app não tem conta, login nem senha. É um jogo educativo de um clube fechado de Desbravadores (Igreja Adventista do Sétimo Dia).

Como testar:
1. Abra o app e escolha qualquer unidade (ex.: Leões).
2. Toque em "Visitante" — assim você joga sem usar o nome de nenhum membro do clube e sem somar pontos no ranking.
3. Monte a partida (assuntos e quantidade de perguntas) e toque em "Jogar sozinho". Todo o conteúdo funciona offline, embutido no app.
4. O ranking (botão "Ranking") mostra a classificação do clube por jogador e por unidade.
5. "Desafiar amigos" é o duelo ao vivo entre dois membros do clube, por código de 6 números ou QR Code; ele precisa de internet e de outro jogador.

A seleção de nome sem senha existe porque é uma lista fechada e conhecida do clube (sistema de honra para incentivar o estudo), não uma conta de usuário. Não há anúncios, compras no app nem conteúdo gerado por usuários (sem chat e sem texto livre).
```

### 2.2 Apple — App Review Information / Notes (em inglês, para o revisor)

```text
Perguntados DBV is an educational quiz game made by a local Pathfinder club (Seventh-day Adventist Church) to help its members study club content: Pathfinder classes, Bible and ideals, flags, Camporee, knots and uniform.

There is no account, login or password. The app contains a closed roster of club members (first name + unit) used only to attribute points in the club ranking — an honor system inside a known group, not user authentication.

How to review:
1. Open the app and pick any unit (e.g. "Leões").
2. Tap "Visitante" (Visitor) to play without using any club member's name; visitor scores do not enter the shared ranking.
3. Choose topics and number of questions, then tap "Jogar sozinho" (Play solo). All 236 challenges are embedded in the app and work fully offline.
4. "Ranking" shows the club leaderboard by player and by unit (synced over HTTPS when online).
5. "Desafiar amigos" is a live 1-vs-1 duel between two club members via a 6-digit code or QR code; it requires internet and a second player.

No ads, no in-app purchases, no chat, no free-text user content, no tracking. Religious content is educational (Bible questions and Pathfinder ideals) and is declared in the age-rating questionnaire.
```

Contato para a revisão Apple (nome, telefone e e-mail de quem responde):
`[A CONFIRMAR: contato de revisão — só a Sloan preenche]`.

### 2.3 Risco Apple 4.2 (funcionalidade mínima / “só um site”)

O app embute o jogo completo e funciona offline; não é uma casca vazia para o
site. Para deixar isso evidente na revisão:

- As notas acima dizem explicitamente “embedded / fully offline”.
- As screenshots mostram telas do jogo (unidades, pergunta, ranking, nós),
  não páginas web.
- Não prometer na ficha recurso que o app não tem (notificações, login etc.).
- Se a Apple questionar, responder apontando: 236 desafios embutidos, modos
  solo/infinito/duelo, ranking sincronizado e funcionamento offline — ou seja,
  experiência completa dentro do app, com a web só como sincronização.

## 3. Classificação etária (rascunho honesto, item a item)

### 3.1 Google Play — questionário IARC

| Pergunta (tema) | Resposta | Por quê |
|---|---|---|
| Violência (realista, cartoon, sangue) | Não | Só perguntas e respostas |
| Conteúdo sexual / nudez | Não | — |
| Linguagem imprópria | Não | Textos educativos |
| Drogas, álcool, tabaco | Não | — |
| Medo / terror | Não | — |
| Apostas (reais ou simuladas) | Não | Sem apostas nem prêmios |
| Compras no app | Não | Não há compras |
| Anúncios | Não | Não há anúncios |
| Compartilha localização do usuário | Não | Sem localização |
| **Interação entre usuários** | **Sim** | Ranking com primeiro nome + unidade dos membros e duelos entre membros. Sem chat, sem texto livre, sem foto de perfil |
| Conteúdo gerado por usuários compartilhado | Não* | Ninguém publica texto/imagem; só pontos entram no ranking. Se o console agrupar “pontos/nome no ranking” nesta pergunta, responder **Sim** e descrever |
| Conteúdo religioso | Sim, educativo | Perguntas de Bíblia e ideais dos Desbravadores (declarar se o formulário perguntar) |

Resultado esperado: **Livre / Everyone** (com o elemento interativo “interação
entre usuários”, se o IARC o exibir). Quem decide é o questionário — responder
exatamente como acima, sem “suavizar” a interação.

### 3.2 Apple — questionário de classificação (escala atual 4+/9+/13+/16+/18+)

Capacidades/controles:

| Item | Resposta |
|---|---|
| Controles parentais / verificação de idade no app | Não |
| Acesso irrestrito à web (navegador embutido) | Não — o app só abre as páginas do próprio jogo (privacidade/créditos) |
| Conteúdo gerado por usuários | Não* — sem texto livre, foto ou publicação; só nome da lista fechada + pontos no ranking. Se a definição do console incluir ranking, marcar **Sim** (isso, sozinho, mantém 4+) |
| Mensagens/chat | Não — duelo é só responder às mesmas perguntas; convite aparece dentro do jogo, sem conversa |
| Mídia social (feed, compartilhar, amplificar) | Não |
| Publicidade | Não |
| Localização compartilhada | Não |
| Relacionamentos/encontros | Não |

Conteúdo (frequência de cada item): violência cartoon/fantasia **Nenhuma**;
violência realista **Nenhuma**; armas **Nenhuma**; conteúdo sexual/nudez
**Nenhum**; temas sugestivos/maduros **Nenhum**; palavrões/humor vulgar
**Nenhum**; terror/medo **Nenhum**; álcool/tabaco/drogas **Nenhum**;
apostas **Nenhuma**; caixa de recompensa (loot box) **Não**; temas médicos
**Nenhum**. Competições: é uma competição interna de pontos **sem prêmio** —
se o console perguntar por “contests”, responder conforme a definição dele
(sem prêmio, tende a **Não**; marcando “infrequente”, o resultado continua 4+).

Resultado esperado: **4+** (no Brasil, tende a **Livre/AL**). Conteúdo
religioso educativo, por si só, não eleva a classificação da Apple — mas ele
está declarado na descrição e nas notas de revisão, sem esconder.

### 3.3 Público-alvo, Designed for Families e categoria Kids

Fato central: o público real são os desbravadores do clube — crianças e
adolescentes (tipicamente 10–15 anos) — mais a diretoria adulta. E o app, do
jeito que está, **mostra primeiro nome + unidade de membros (incluindo
menores) para qualquer pessoa que baixar o app**, porque a lista vai
embutida e o ranking é aberto dentro do jogo.

⚠️ **DECISÃO DA SLOAN (a mais importante desta ficha):** antes de publicar nas
lojas públicas, escolher um caminho:

1. **Publicar como está**, com consentimento documentado dos responsáveis
   para nome+unidade+pontos aparecerem no app/ranking; ou
2. **Versão de loja sem a lista aberta** (ex.: só visitante/apelido, ou lista
   liberada por código do clube), mantendo a lista completa só no site do
   clube. Isso muda textos de revisão e de privacidade — avisar para ajustar.

Recomendação de declaração, assumindo o caminho 1:

- **Play — público-alvo:** declarar as faixas reais de uso
  `[A CONFIRMAR: idades do clube — ex.: 10–12, 13–15, 16–17 e 18+]`. Não
  declarar só “13+” para fugir das regras se crianças menores usam o app: é
  desonesto e a revisão pode barrar. Incluir faixa abaixo de 13 obriga a
  cumprir a **política Families** do Play (o app já está bem posicionado: sem
  anúncios, sem compras, privacidade publicada, coleta mínima).
- **Designed for Families (selo/programa de destaque infantil do Play):**
  **não aderir** por enquanto. Prós de aderir: confiança dos pais e possível
  destaque para famílias. Contras: exigências e revisão mais rígidas,
  exposição pública maior de um app feito para um clube fechado com nomes de
  menores, e nenhum ganho prático para o objetivo (os garotos do clube).
  Cumprir a política Families é diferente de buscar o selo.
- **Apple — categoria Kids:** **não usar**. Prós: descoberta por pais.
  Contras: regras próprias bem restritas (links externos, coleta de dados de
  crianças, publicidade) e o mesmo problema de exposição. Manter
  **Educação** geral com classificação 4+ descreve o app sem colocá-lo na
  vitrine infantil.
- Nas duas lojas: **não** usar fotos, nomes ou imagens de menores reais na
  ficha/screenshots (as imagens em `docs/screenshots/` já evitam isso).

## 4. Privacidade nas lojas (coerente com `site/privacidade.html`)

Base factual: sem conta/senha; coleta só (a) primeiro nome + unidade
escolhidos na lista fechada, (b) pontos/acertos/nº de perguntas das partidas
e estado dos duelos, enviados por HTTPS ao servidor do clube (Cloudflare D1),
e (c) um código aleatório do aparelho usado nos duelos. Progresso e histórico
ficam no aparelho. Sem anúncios, sem rastreamento, sem venda/compartilhamento
para terceiros (Cloudflare é só a infraestrutura). Exclusão: pelo contato da
página de privacidade; dados locais somem ao limpar os dados do app.

### 4.1 Google Play — Data safety (rascunho)

| Pergunta | Resposta |
|---|---|
| O app coleta ou compartilha dados do usuário? | Coleta: **Sim**. Compartilha: **Não** |
| Dados criptografados em trânsito? | **Sim** (HTTPS) |
| Usuário pode pedir exclusão dos dados? | **Sim**, pelo contato na página de privacidade `[A CONFIRMAR: e-mail]` |
| Coleta é obrigatória ou opcional? | Opcional na prática: dá para jogar como Visitante sem entrar no ranking; nome/pontos só são enviados se o jogador escolher um nome da lista |

Tipos de dados coletados (todos: finalidade **funcionalidade do app**;
compartilhados: **não**; processados de forma efêmera: **não**):

| Tipo (categoria do Play) | O que é neste app |
|---|---|
| Informações pessoais → **Nome** | Primeiro nome escolhido na lista do clube (+ unidade) |
| **IDs do dispositivo ou outros IDs** | Código aleatório gerado pelo app para reconhecer o aparelho num duelo (não é ID de publicidade) |
| Atividade no app → **Interações no app** | Pontos, acertos e nº de perguntas por partida; respostas/pontos durante um duelo |

Não coletados (responder “não” para o restante): localização, informações
financeiras, saúde, mensagens, fotos/vídeos, áudio, arquivos, contatos,
calendário, histórico de navegação, informações de desempenho/registros de
falha (não há ferramenta de analytics/crash de terceiros).

> Atenção: se a versão de loja mudar a coleta (ex.: sem lista de nomes),
> atualizar esta tabela e a página de privacidade juntas.

### 4.2 Apple — App Privacy (rascunho)

- **Rastreamento (tracking): Não.** Sem “Data Used to Track You”, sem ATT.
- **Dados vinculados ao usuário (Data Linked to You)** — finalidade única:
  **App Functionality**:
  | Tipo (categoria da Apple) | O que é neste app |
  |---|---|
  | Contact Info → **Name** | Primeiro nome + unidade escolhidos na lista do clube |
  | Identifiers → **User ID / Device ID** | Posição do jogador na lista e código aleatório do aparelho (duelos) |
  | Usage Data → **Product Interaction** | Pontos, acertos, partidas e duelos |
- **Dados não vinculados / demais categorias:** não coletados (localização,
  contatos, fotos, saúde, finanças, navegação, busca, diagnósticos etc.).
- URL de privacidade: https://perguntados-dbv-dsa.pages.dev/privacidade.html

## 5. Screenshots e artes (`docs/screenshots/`)

Método: **montagens** geradas com Python/PIL nas cores e no layout do jogo
(roxo `#492095/#281054`, amarelo `#ffda39`, botões de resposta coloridos),
porque não havia navegador headless disponível nesta preparação. Nenhum nome
de membro aparece: só unidades, uma pergunta de exemplo e ranking **por
unidade** (pontos ilustrativos). ⚠️ Antes de enviar, o ideal é substituir
pelas **capturas reais do app** no aparelho (as lojas pedem a experiência
real; texto de benefício deve ficar em até ~20% da imagem) — estas montagens
servem de reserva e de roteiro das telas/ordem.

| Arquivo | Tamanho | Uso |
|---|---|---|
| `play-1080x1920-01-inicio.png` … `-04-nos-e-duelos.png` | 1080×1920 | Play, celular (mín. 2; enviar as 4, nesta ordem) |
| `apple-iphone-1290x2796-01-inicio.png` … `-04-…png` | 1290×2796 | Apple iPhone (classe 6,9″; 1–10 imagens) |
| `apple-ipad-2064x2752-01-inicio.png` … `-04-…png` | 2064×2752 | Apple iPad 13″ — **só se o app for publicado para iPad** `[A CONFIRMAR: iPhone apenas ou iPhone+iPad]` |
| `play-icone-512.png` | 512×512 (com alfa) | Ícone da ficha do Play `[A CONFIRMAR: usar este ou o ícone oficial do app]` |
| `play-feature-graphic-1024x500.png` | 1024×500 (sem alfa) | Gráfico de destaque do Play (obrigatório) |

Textos alternativos (Play pede descrição de cada screenshot, até 140
caracteres): 01 “Tela inicial para escolher a unidade do clube”; 02 “Pergunta
de Bíblia e ideais com quatro alternativas”; 03 “Ranking do clube por
unidade”; 04 “Pergunta de nós com alternativas e convite para duelo”.

## 6. Checklist de primeira publicação (na ordem)

Legenda: **[Sloan]** = só ela faz (conta, pagamento, identidade, decisão);
**[preparar]** = dá para deixar pronto antes; **[console]** = preencher com os
textos deste documento.

### Antes das lojas

- [ ] **[Sloan]** Decidir o caminho da lista de nomes (seção 3.3) e, se for
      publicar como está, garantir o consentimento dos responsáveis.
- [ ] **[Sloan]** Confirmar o e-mail de contato e o nome de desenvolvedor
      exibido; trocar os `[A CONFIRMAR]` aqui e em `site/privacidade.html`.
- [ ] **[preparar]** Publicar o site com `privacidade.html` e abrir
      https://perguntados-dbv-dsa.pages.dev/privacidade.html para conferir
      que responde (as lojas acessam essa URL na revisão).
- [ ] **[preparar]** Gerar os builds finais (Android `.aab` assinado; iOS
      via Codemagic) com versão/build novos. IDs:
      `[A CONFIRMAR: package Android]` · `[A CONFIRMAR: bundle ID iOS]`.
- [ ] **[preparar]** Trocar as montagens por capturas reais, se possível
      (seção 5), sem nomes de menores nas imagens.

### Google Play

- [ ] **[Sloan]** Conta de desenvolvedor do Play (taxa única de US$ 25,
      verificação de identidade; conta pessoal nova pode exigir teste
      fechado com 12 testadores por 14 dias antes da produção — planejar o
      prazo com os adultos do clube como testadores).
- [ ] **[console]** Criar o app: nome, idioma pt-BR, grátis, categoria
      Educação (seção 1).
- [ ] **[console]** Ficha: descrição curta/longa, ícone 512, feature graphic
      1024×500, 4 screenshots de celular + textos alternativos (seção 5).
- [ ] **[console]** Conteúdo do app: política de privacidade (URL), acesso
      ao app (instruções da seção 2.1), anúncios = não, classificação IARC
      (seção 3.1), público-alvo e Families (seção 3.3), Data safety
      (seção 4.1), app governamental/financeiro/saúde = não.
- [ ] **[console]** Enviar o `.aab` para teste fechado → cumprir o período
      exigido (se aplicável) → solicitar acesso à produção → publicar.
- [ ] **[Sloan]** Aprovar a publicação quando a revisão liberar.

### App Store (Apple)

- [ ] **[Sloan]** Apple Developer Program (US$ 99/ano, identidade; acordos
      aceitos no App Store Connect mesmo para app grátis).
- [ ] **[console]** Criar o app: nome, subtítulo, idioma pt-BR, bundle ID,
      SKU `[A CONFIRMAR: SKU]`, categoria Educação/Jogos-Trivia.
- [ ] **[console]** Ficha: descrição, palavras-chave, texto promocional,
      URLs de suporte/privacidade/marketing, screenshots iPhone 1290×2796
      (e iPad 2064×2752 só se publicar para iPad).
- [ ] **[console]** App Privacy (seção 4.2), classificação etária
      (seção 3.2), preço grátis e disponibilidade (Brasil, ou países que a
      Sloan escolher `[A CONFIRMAR: países]`).
- [ ] **[console]** Enviar o build (TestFlight), testar como Visitante,
      preencher as notas de revisão (seção 2.2) e o contato de revisão.
- [ ] **[Sloan]** Enviar para revisão e, aprovado, liberar (manual ou
      automático — escolha dela).

### Depois de publicado

- [ ] Conferir as fichas públicas nas duas lojas e testar baixar/jogar como
      Visitante num aparelho limpo.
- [ ] Guardar os links das lojas e divulgar no clube.
- [ ] Qualquer mudança de coleta de dados: atualizar `privacidade.html`,
      Data safety e App Privacy juntos, antes da atualização do app.

## 7. Placeholders que a Sloan precisa confirmar

1. E-mail de contato (ficha, privacidade e pedido de exclusão).
2. Nome de desenvolvedor/vendedor exibido nas lojas.
3. Decisão sobre a lista de nomes de menores no app público (seção 3.3) e
   consentimento dos responsáveis, se publicar como está.
4. Faixas etárias reais do público-alvo no Play.
5. Categoria final no Play (Educação recomendado vs. Jogos/Trivia).
6. iPhone apenas ou iPhone + iPad; países de disponibilidade na Apple.
7. Package Android, bundle ID iOS e SKU.
8. Contato de revisão da Apple (nome/telefone/e-mail).
9. Ícone oficial da ficha (usar o gerado ou o do app).
