<#
.SYNOPSIS
  Otimiza qualquer vídeo (MP4/MOV/WebM) ou GIF bruto para o padrão leve do Academia Blindão
  compatível com Safari/iOS (<video autoplay loop muted playsinline>) + 4G/5G.

.EXAMPLE
  .\scripts\optimize-media.ps1 -InputFile .\bruto\agachamento.mov -Slug agachamento-livre
#>

param(
  [Parameter(Mandatory = $true)]
  [string]$InputFile,

  [Parameter(Mandatory = $true)]
  [string]$Slug,

  [int]$Width = 480,
  [int]$Fps = 24,
  [int]$Crf = 27
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $InputFile)) {
  throw "Arquivo de entrada não encontrado: $InputFile"
}

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
  $localFfmpeg = Join-Path $PSScriptRoot '..\node_modules\ffmpeg-static\ffmpeg.exe'
  if (Test-Path $localFfmpeg) {
    $ffmpeg = (Resolve-Path $localFfmpeg).Path
  } else {
    throw "FFmpeg não encontrado. Instale via winget ou rode npm install."
  }
}

$videosDir = Join-Path $PSScriptRoot '..\public\media\videos'
$thumbsDir = Join-Path $PSScriptRoot '..\public\media\thumbs'
New-Item -ItemType Directory -Force -Path $videosDir, $thumbsDir | Out-Null

$outVideo = Join-Path $videosDir "$Slug.mp4"
$outThumb = Join-Path $thumbsDir "$Slug.webp"

Write-Output "Convertendo vídeo otimizado para iOS/4G: $outVideo"
& $ffmpeg -y -i $InputFile `
  -vf "scale=${Width}:-2:flags=lanczos,fps=${Fps}" `
  -c:v libx264 -profile:v main -level 3.1 -pix_fmt yuv420p `
  -crf $Crf -preset slow -movflags +faststart -an `
  $outVideo

Write-Output "Gerando thumbnail estática WebP: $outThumb"
& $ffmpeg -y -i $outVideo `
  -vf "select=eq(n\,10)" -vframes 1 -c:v libwebp -quality 82 `
  $outThumb

$vKb = [math]::Round((Get-Item $outVideo).Length / 1KB, 1)
$tKb = [math]::Round((Get-Item $outThumb).Length / 1KB, 1)
Write-Output "Concluído! MP4: ${vKb} KB | WebP: ${tKb} KB"
