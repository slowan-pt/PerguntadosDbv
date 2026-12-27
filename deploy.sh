#!/bin/sh
# Publica o Perguntados DBV no Cloudflare Pages (projeto perguntados-dbv-dsa).
# Uso: DBV_ROSTER=/caminho/lista.md ./deploy.sh
# Sem a lista do clube o script para: nunca publica a versão de visitante
# por engano. Para a versão pública sem cadastro, use DBV_PUBLIC=1 no build.
set -eu
cd "$(dirname "$0")"
# Proteção temporária: esta árvore não contém a versão de produção de 25/12.
echo "Publicação de produção bloqueada: recupere a versão de 25/12 e valide a regra de 200 perguntas solo/dia, duelos e bônus antes de liberar." >&2
exit 1
if [ -z "${DBV_ROSTER:-}" ] || [ ! -f "$DBV_ROSTER" ]; then
  echo "Lista do clube não encontrada. Defina DBV_ROSTER com o arquivo privado da lista." >&2
  exit 1
fi
unset DBV_PUBLIC || true
node build.cjs
node modern.cjs
node verifyQuestions.cjs
node verifyRanking.cjs
npx --yes wrangler pages deploy site --project-name perguntados-dbv-dsa --branch main
echo "Publicado: https://perguntados-dbv-dsa.pages.dev/"
