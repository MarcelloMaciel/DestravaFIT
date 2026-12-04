import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const ROOT = process.cwd();
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

function runStep(label, cmd, args) {
  console.log(`\n==> ${label}`);
  const res = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: 'inherit',
    shell: isWin,
  });
  if (res.status !== 0) {
    console.error(`ERRO ao executar: ${cmd} ${args.join(' ')}`);
    process.exit(res.status ?? 1);
  }
}

function hasSystemFfmpeg() {
  const res = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore', shell: isWin });
  return res.status === 0;
}

function countFiles(relDir, ext) {
  const dir = path.join(ROOT, relDir);
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir).filter((f) => f.endsWith(ext)).length;
}

function main() {
  console.log('=== DestravaFIT — Verificação e Preparação do Ambiente Local ===');

  // 1. Verificar versão do Node.js
  const major = Number(process.versions.node.split('.')[0]);
  if (Number.isNaN(major) || major < 20) {
    console.error(
      `ERRO: Node.js ${process.versions.node} detectado. Instale Node.js LTS >= 20 (recomendado v22).`,
    );
    process.exit(1);
  }
  console.log(`[OK] Node.js v${process.versions.node} (${process.platform}/${process.arch})`);

  // 2. Garantir arquivo .env local
  const envExample = path.join(ROOT, '.env.example');
  const envFile = path.join(ROOT, '.env');
  if (!fs.existsSync(envFile) && fs.existsSync(envExample)) {
    fs.copyFileSync(envExample, envFile);
    console.log('[OK] Arquivo .env criado a partir de .env.example (modo offline-first ativo).');
  } else {
    console.log('[OK] Arquivo .env verificado.');
  }

  // 3. Garantir binários nativos (esbuild + ffmpeg-static ou ffmpeg do sistema)
  const staticFfmpegReady = Boolean(ffmpegPath && fs.existsSync(ffmpegPath));
  if (!staticFfmpegReady && !hasSystemFfmpeg()) {
    console.log('[INFO] Binário FFmpeg local ausente; reconstruindo esbuild e ffmpeg-static...');
    runStep('Reconstruindo binários nativos npm', npmCmd, ['rebuild', 'esbuild', 'ffmpeg-static']);
  }

  const ffmpegReadyNow = Boolean((ffmpegPath && fs.existsSync(ffmpegPath)) || hasSystemFfmpeg());
  if (ffmpegReadyNow) {
    console.log('[OK] FFmpeg disponível para geração/otimização de mídias.');
  } else {
    console.warn(
      '[AVISO] FFmpeg não encontrado, mas as 60 mídias prontas já acompanham o repositório.',
    );
  }

  // 4. Verificar mídias otimizadas (90 vídeos MP4, 90 thumbnails WebP e 4 ícones PWA)
  const videos = countFiles('public/media/videos', '.mp4');
  const thumbs = countFiles('public/media/thumbs', '.webp');
  const icons = countFiles('public/icons', '.png');

  if (videos < 90 || thumbs < 90 || icons < 4) {
    console.log(
      `[INFO] Mídias incompletas (${videos}/90 MP4, ${thumbs}/90 WebP, ${icons}/4 ícones). Gerando automaticamente...`,
    );
    runStep('Gerando mídias ausentes', process.execPath, ['scripts/generate-media.mjs']);
  } else {
    console.log(`[OK] Mídias completas: ${videos} vídeos MP4, ${thumbs} thumbnails WebP e ${icons} ícones PWA.`);
  }

  // 5. Validar TypeScript e sincronização do README
  runStep('Validando tipagem TypeScript (typecheck)', npmCmd, ['run', 'typecheck']);
  runStep('Validando sincronização do README (docs:check)', npmCmd, ['run', 'docs:check']);

  console.log('\n=== Ambiente local 100% pronto! ===');
  console.log(`Para iniciar o servidor local, execute: ${npmCmd} run dev`);
}

main();
