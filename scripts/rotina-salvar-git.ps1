<#
.SYNOPSIS
  Rotina automatizada para validar e salvar alterações do DestravaFIT no repositório GitHub (origin/main).

.EXAMPLE
  npm.cmd run git:salvar
  .\scripts\rotina-salvar-git.ps1 -Mensagem "feat: novo recurso"
#>

param(
  [string]$Mensagem = ""
)

$ErrorActionPreference = 'Stop'

# Garante Node.js e MinGit portáteis no PATH desta sessão
$nodeDir = "$env:LOCALAPPDATA\Programs\nodejs"
$gitDir = "$env:LOCALAPPDATA\Programs\MinGit\cmd"
if (Test-Path $nodeDir) { $env:Path = "$nodeDir;$env:Path" }
if (Test-Path $gitDir)  { $env:Path = "$gitDir;$env:Path" }

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot '..')
Set-Location $repoRoot

Write-Output "=== [1/5] Validando TypeScript, ESLint e Testes (DestravaFIT) ==="
& npm.cmd run typecheck
if ($LASTEXITCODE -ne 0) { throw "Falha no typecheck." }

& npm.cmd run lint
if ($LASTEXITCODE -ne 0) { throw "Falha no lint." }

& npm.cmd test
if ($LASTEXITCODE -ne 0) { throw "Falha nos testes automatizados." }

Write-Output "=== [2/5] Atualizando build PWA e Capacitor iOS ==="
& npm.cmd run build:ios
if ($LASTEXITCODE -ne 0) { throw "Falha no build:ios." }

Write-Output "=== [3/5] Sincronizando estrutura e métricas no README.md ==="
& npm.cmd run docs:sync
if ($LASTEXITCODE -ne 0) { throw "Falha ao atualizar README.md." }

Write-Output "=== [4/5] Preparando commit no Git ==="
& git add -A
$pending = & git status --porcelain

if ($pending) {
  if ([string]::IsNullOrWhiteSpace($Mensagem)) {
    $stamp = Get-Date -Format "yyyy-MM-dd HH:mm"
    $Mensagem = "chore(rotina): atualizacao DestravaFIT ($stamp)"
  }
  & git commit -m $Mensagem
  if ($LASTEXITCODE -ne 0) { throw "Falha ao criar commit." }
} else {
  Write-Output "Nenhuma alteração pendente para novo commit; verificando envio remoto..."
}

Write-Output "=== [5/5] Enviando para GitHub (origin main) ==="
& git push -u origin main
if ($LASTEXITCODE -ne 0) { throw "Falha no git push para origin/main." }

Write-Output "Rotina concluída com sucesso! Repositório DestravaFIT atualizado no GitHub."
