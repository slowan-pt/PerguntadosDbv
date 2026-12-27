# Perguntados DBV

Jogo de perguntas do Clube Fonseca para navegador e Android. O objetivo é incentivar os garotos a aprender o conteúdo do jogo: seis classes, Bíblia e ideais, bandeiras, Campori (provas P1–P6 e Cross), nós e uniforme de encaixar peças, com partidas individuais, modo infinito e duelos.

## Executar localmente

Use Node.js 22 ou mais recente. O build exige a lista do clube **ou** a versão pública explícita — sem um dos dois ele para com erro, para ninguém publicar a versão de visitante por engano.

```sh
# Versão pública, sem cadastro (nomes locais):
DBV_PUBLIC=1 node build.cjs && node modern.cjs
# Versão do clube (lista privada fora do repositório):
DBV_ROSTER=/caminho/lista.md node build.cjs && node modern.cjs
npx --yes serve site
```

No PowerShell, defina a variável antes: `$env:DBV_PUBLIC='1'` ou `$env:DBV_ROSTER='C:\caminho\lista.md'`. Abra o endereço local indicado no terminal. O progresso individual é salvo no navegador. Os recursos online dependem do serviço do clube.

## Atenção: preservação da versão de produção (25/12/2026)

**Não publique este snapshot por cima do Cloudflare em funcionamento.** O código em produção de 25/12 contém regras posteriores à versão originalmente enviada ao GitHub. Os scripts de publicação estão temporariamente bloqueados até que essa versão seja reconciliada e testada.

Regras de produção aprovadas: 200 perguntas solo pontuadas por dia (renovação à meia-noite), excedente como treino sem pontos de ranking, máximo de 10 duelos pontuados por dia contra a mesma pessoa e bônus único de 5.000 pontos pelo domínio de todos os desafios. O perfil deve diferenciar o total oficial do progresso de treino e da sincronização pendente. Não repasse pontos de treino ou resultados já contabilizados; só recupere partidas comprovadamente elegíveis e não registradas, respeitando a data original e mantendo a idempotência. Preserve os dados locais e a base D1, inclusive tabelas de domínio e limites. Os tetos de 2.400 perguntas descritos abaixo pertencem à tentativa de recuperação nesta árvore e **não constituem a regra aprovada para publicação**.

## Publicar (um comando; temporariamente bloqueado)

No PC do clube, com a lista em `Downloads\prompt-codex-perguntados-dbv.md` (ou informe `-Roster`):

```powershell
.\deploy.ps1
```

Em Linux/macOS: `DBV_ROSTER=/caminho/lista.md ./deploy.sh`. O script compila na ordem certa, roda as verificações e publica com `wrangler pages deploy` no projeto Cloudflare Pages `perguntados-dbv-dsa` (site em https://perguntados-dbv-dsa.pages.dev/), incluindo as funções de `functions/api`. É preciso estar logado no Wrangler (`npx wrangler login`) na conta dona do projeto. O CI do GitHub compila só a versão pública e roda as verificações a cada push; ele **não** publica o site do clube, porque a lista não fica no repositório.

## Configuração opcional

Para uma instância própria no Cloudflare Pages, copie wrangler.example.jsonc para wrangler.jsonc e configure o banco D1 vinculado como DB. Aplique schema.sql e duel.sql em um banco novo. As funções ficam em functions/api. Ajuste o domínio do site em android/MainActivity.java.

A lista do clube, os links de acesso e as credenciais não fazem parte deste repositório. DBV_PUBLIC=1 força a compilação sem cadastro. Para uma instalação autorizada, DBV_ROSTER indica o arquivo Markdown privado usado pelo importador de build.cjs. O segundo bloco JSON contém os campos nome, unidade e funcao. O arquivo local .nomes-compostos aceita um nome por linha. Apenas os nomes de exibição e a unidade ficam disponíveis sem acesso ao clube na versão compilada.

**Não reordene a lista.** O jogador é identificado pela posição (0–45) no arquivo; reordenar, inserir ou remover alguém no meio remapa o histórico de ranking e duelos para outra pessoa. Acrescente gente nova só no fim, ou migre o banco junto.

## Ranking: tetos e moderação (snapshot anterior, não publicar)

O ranking é aberto e a seleção do nome não autentica a identidade — é um sistema de honra para incentivar o estudo, não uma competição oficial. Para ninguém estragar a brincadeira, o servidor impõe tetos:

- até **300 perguntas por envio** (o cliente fatia partidas do modo infinito maiores que isso, sem perder pontos);
- até **2.400 perguntas por jogador em 24h** e **120 envios por hora** — acima disso a API responde 429 e o aparelho guarda os pontos na fila para enviar depois, sem travar;
- duelos são calculados pelo servidor e entram no ranking mesmo quando o jogador atinge o teto de partidas solo.

Para apagar uma partida poluída, defina o segredo `ADMIN_TOKEN` no projeto Pages (painel do Cloudflare → Settings → Environment variables, ou `npx wrangler pages secret put ADMIN_TOKEN --project-name perguntados-dbv-dsa`) e chame:

```sh
curl -X DELETE -H "Authorization: Bearer <ADMIN_TOKEN>" \
  "https://perguntados-dbv-dsa.pages.dev/api/ranking?id=<id-da-partida>"
```

O total do jogador é descontado automaticamente e o ID fica bloqueado contra reenvios. Alternativa pelo console D1: `DELETE FROM games WHERE id='<id-da-partida>';` (o mesmo desconto acontece). Para achar o id, consulte `SELECT * FROM games ORDER BY created DESC;` no console D1.

## Atualização de sincronização e recuperação (experimental, não aplicar à produção)

Antes de publicar esta versão em uma instalação existente, execute **schema.sql** no banco D1 vinculado como DB. O script é aditivo/idempotente (não apaga as tabelas nem os resultados), acrescenta a tabela de IDs removidos e o trigger de moderação. Faça backup e preserve a ordem da lista privada. Não publique uma versão pública sem a lista do clube por cima da instalação atual.

No aparelho original, selecione o nome e abra o jogo. A fila de partidas pendentes é reenviada automaticamente respeitando os limites; erros 409/422 ficam visíveis para revisão e não são marcados como confirmados. Use “Verificar meus envios” para auditar IDs do histórico local. Se partidas anteriormente marcadas como enviadas não estiverem no servidor, o botão de recuperação permite reenviar IDs elegíveis, sem duplicar os já gravados. Confirme com a diretoria antes de recuperar uma partida que possa ter sido moderada antes da migração (não há registro retroativo de exclusões). Partidas antigas sem ID estável, duelos antigos sem ID do servidor e registros removidos antes da atualização exigem revisão manual. Não limpe o armazenamento do aparelho.

Os pontos locais incluem uma partida em andamento; o ranking apresenta somente partidas registradas no servidor. A auditoria é por aparelho, não revela o histórico de outros aparelhos.

## Android

No Windows com JDK 21, Android SDK 36 e Build Tools 35.0.0, defina ANDROID_HOME e compile o site antes de executar ./apk.ps1 no PowerShell. Guarde a chave de assinatura fora do projeto.

## Testes e créditos

- `node verifyQuestions.cjs` — contagem por categoria, alternativas válidas, duplicadas e o tamanho do baralho do duelo.
- `node verifySync.cjs` — testa fila, rejeições e recuperação no cliente.
- `node verifyRanking.cjs` — API de ranking e teto do duelo com D1 mockado (envio normal, n absurdo, teto diário, moderação com/sem token).
- Com playwright-core e Microsoft Edge instalados, execute node verifyDefault.cjs para verificar a seleção de assuntos e a rolagem, e node verifyShared.cjs para testar a soma entre dois navegadores, importação de partidas antigas, reenvio sem duplicação e exclusão de visitantes em um banco SQLite temporário.

Os créditos e licenças das imagens de nós estão em [site/creditos.html](site/creditos.html).

## Publicação nas lojas (Play e App Store)

Versão única em `version.json`: subir `versionName`/`versionCode` na main dispara os dois fluxos.

- **Google Play** (GitHub Actions, `.github/workflows/android-play.yml`): build do site do clube, AAB assinado via `scripts/build-aab.sh` (aapt2 + d8 + bundletool, sem Gradle; projeto Gradle equivalente em `android/`) e publicação em produção 100% pela Play Developer API. Secrets no GitHub: `DBV_ROSTER_B64`, `NOMES_COMPOSTOS_B64`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`, `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`. Package: `br.fonseca.perguntadosdbv`. A chave de upload nunca entra no repo.
- **App Store** (Codemagic, `codemagic.yaml`, só iOS no Mac do plano grátis): build do site, cópia para `ios/www`, assinatura automática pela integração App Store Connect, IPA e submissão com lançamento após aprovação. Grupo de variáveis `perguntados_dbv` com `DBV_ROSTER_B64` e `NOMES_COMPOSTOS_B64` (Secure). Bundle id: `br.fonseca.perguntadosdbv`.
- Textos de ficha, classificação, privacidade e checklist da primeira publicação: `docs/lojas.md`. Página de privacidade: `site/privacidade.html` (publicada junto com o site).

