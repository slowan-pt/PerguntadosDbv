# Perguntados DBV

Jogo de perguntas do Clube Fonseca para navegador e Android. Inclui seis classes, Bíblia e ideais, bandeiras, nós e uniforme, com partidas individuais, modo infinito e duelos.

## Executar localmente

Use Node.js 22 ou mais recente. Na raiz do projeto, execute na ordem abaixo.

```sh
node build.cjs
node modern.cjs
npx --yes serve site
```

Abra o endereço local indicado no terminal. A versão pública do código funciona sem cadastro com nomes locais. O progresso individual é salvo no navegador. Os recursos online dependem do serviço do clube.

## Configuração opcional

Para uma instância própria no Cloudflare Pages, copie wrangler.example.jsonc para wrangler.jsonc e configure o banco D1 vinculado como DB. Aplique schema.sql e duel.sql em um banco novo. As funções ficam em functions/api. Ajuste o domínio do site em android/MainActivity.java. O ranking é aberto e a seleção do nome não autentica a identidade. Mantenha a ordem original dos cadastros, pois a posição no arquivo identifica o jogador no banco.

A lista do clube, os links de acesso e as credenciais não fazem parte deste repositório. DBV_PUBLIC=1 força a compilação sem cadastro. Para uma instalação autorizada, DBV_ROSTER indica o arquivo Markdown privado usado pelo importador de build.cjs. O segundo bloco JSON contém os campos nome, unidade e funcao. O arquivo local .nomes-compostos aceita um nome por linha. Apenas os nomes de exibição e a unidade ficam disponíveis sem acesso ao clube na versão compilada.

## Android

No Windows com JDK 21, Android SDK 36 e Build Tools 35.0.0, defina ANDROID_HOME e compile o site antes de executar ./apk.ps1 no PowerShell. Guarde a chave de assinatura fora do projeto.

## Testes e créditos

Com playwright-core e Microsoft Edge instalados, execute node verifyDefault.cjs para verificar a seleção de assuntos e a rolagem. Os créditos e licenças das imagens de nós estão em [site/creditos.html](site/creditos.html).
Com Node.js 24, execute node verifyShared.cjs para testar a soma entre dois navegadores, importação de partidas antigas, reenvio sem duplicação e exclusão de visitantes em um banco SQLite temporário.
