# Publica o Perguntados DBV no Cloudflare Pages (projeto perguntados-dbv-dsa).
# Uso:  .\deploy.ps1            (usa a lista em Downloads)
#       .\deploy.ps1 -Roster C:\caminho\lista.md
# Sem a lista do clube o script para: nunca publica a versão de visitante
# por engano. Para a versão pública sem cadastro, use DBV_PUBLIC=1 no build.
param([string]$Roster = "$env:USERPROFILE\Downloads\prompt-codex-perguntados-dbv.md")
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path $Roster)) {
  throw "Lista do clube não encontrada em '$Roster'. Informe -Roster com o arquivo privado da lista."
}
$env:DBV_ROSTER = $Roster
Remove-Item Env:DBV_PUBLIC -ErrorAction SilentlyContinue
node build.cjs
if ($LASTEXITCODE) { throw 'build.cjs falhou' }
node modern.cjs
if ($LASTEXITCODE) { throw 'modern.cjs falhou' }
node verifyQuestions.cjs
if ($LASTEXITCODE) { throw 'verifyQuestions.cjs falhou' }
node verifyRanking.cjs
if ($LASTEXITCODE) { throw 'verifyRanking.cjs falhou' }
npx --yes wrangler pages deploy site --project-name perguntados-dbv-dsa --branch main
if ($LASTEXITCODE) { throw 'wrangler pages deploy falhou' }
Write-Host 'Publicado: https://perguntados-dbv-dsa.pages.dev/'
