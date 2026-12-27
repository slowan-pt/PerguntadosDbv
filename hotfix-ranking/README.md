# Correção de exibição de pontuação — 27/12/2026

Esta correção usa a implantação anterior preservada, `2929e6ab.perguntados-dbv-dsa.pages.dev`, como origem fixa. Não publique a versão antiga da raiz deste repositório. O pacote delega as requisições do jogo à implantação existente, sem copiar ou modificar o banco D1, e altera somente os textos da interface de pontuação no HTML principal. Não recria o backend. Não faz recuperação retroativa de pontos nem altera a fila original.

- Ranking oficial é o total retornado pelo servidor; o desempenho local reúne treino, partidas em andamento e envios não confirmados.
- Limites mantidos: 200 perguntas solo/dia, 10 duelos pontuados/dia por adversário, bônus único de 5.000 pontos.
- A prévia bloqueia todas as mutações da API. A produção delega as solicitações à origem antiga.
- A origem fixa deve permanecer ativa. Não exclua a implantação antiga; ela é a dependência e também o ponto de rollback.
- Se o HTML de origem mudar, aplica-se o HTML original sem uma alteração parcial. Cabeçalho `x-dbv-score-hotfix` indica a aplicação.
- Para reverter, use a opção de rollback do Cloudflare para a implantação de 25/12/2026. Não restaure nem zere o banco.

Empacote apenas `_worker.js`, `_routes.json` e `index.html` deste diretório. Teste em uma versão prévia antes de publicar em produção. A correção é uma ponte temporária até recuperar o repositório completo da implantação atual.
