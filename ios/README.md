# Perguntados DBV — iOS

App WKWebView mínimo, equivalente ao Android: o jogo roda dos assets
locais embutidos (pasta `www/`, cópia de `../site`), `/api/` sempre vai
para a rede em `https://perguntados-dbv-dsa.pages.dev`, links externos
abrem no Safari, gesto de voltar habilitado, sem barra de navegação.

Como o WKWebView não intercepta requests https, a página carrega num
scheme próprio (`perguntados://app/...`) servido do bundle espelhando os
caminhos do site; `fetch('/api/...')` é desviado por script injetado
para o lado nativo, que faz a chamada https real (o corpo do POST não
chega de forma confiável ao `WKURLSchemeHandler`). Detalhes no
`PerguntadosDBV/ViewController.swift`. Sem service worker no app: o
`sw.js` não entra no bundle.

## Build e publicação

Automático pelo `codemagic.yaml` da raiz: push na `main` mudando
`../version.json` dispara o workflow `ios-app-store` (Mac M2), que
compila o site com a lista do clube vinda de secret, copia `site/` para
`ios/www/` (sem `sw.js`), assina via integração App Store Connect,
gera o IPA e submete para revisão com lançamento automático após a
aprovação.

A versão do app vem de `../version.json` (`versionName`/`versionCode`),
aplicada por uma build phase do Xcode; os valores no projeto
(`MARKETING_VERSION`/`CURRENT_PROJECT_VERSION`) são só reserva.

## Rodar local (Mac com Xcode)

`www/` é gerado e não é commitado (contém a lista do clube). Para
testar local, gere o site e copie antes de abrir o projeto:

```sh
DBV_ROSTER=/caminho/privado/da/lista.md node ../build.cjs
node ../modern.cjs
rsync -a --exclude sw.js --exclude _routes.json ../site/ www/
open PerguntadosDBV.xcodeproj
```

Bundle id: `br.fonseca.perguntadosdbv` · deployment target iOS 15+.
