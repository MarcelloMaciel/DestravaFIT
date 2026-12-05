import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import ts from 'typescript';
import { Resvg } from '@resvg/resvg-js';
import ffmpegPath from 'ffmpeg-static';

const require = createRequire(import.meta.url);
const FFMPEG_BIN = ffmpegPath && fs.existsSync(ffmpegPath) ? ffmpegPath : 'ffmpeg';

const ROOT = process.cwd();
const VIDEOS_DIR = path.join(ROOT, 'public', 'media', 'videos');
const THUMBS_DIR = path.join(ROOT, 'public', 'media', 'thumbs');
const ICONS_DIR = path.join(ROOT, 'public', 'icons');
const REGISTRY_ENTRY = path.join(
  ROOT,
  'src',
  'features',
  'exercises',
  'visuals',
  'exerciseVisualRegistry.ts',
);

fs.mkdirSync(VIDEOS_DIR, { recursive: true });
fs.mkdirSync(THUMBS_DIR, { recursive: true });
fs.mkdirSync(ICONS_DIR, { recursive: true });

const WIDTH = 720;
const HEIGHT = 540;
const FPS = 24;
const FRAMES = 96; // 4.0s ciclo contínuo nas 5 fases biomecânicas
const THUMB_T = 0.44; // Ponto de contração máxima (p = 1.0) com destaque cromático completo

/**
 * Carrega módulos TypeScript locais em memória usando `ts.transpileModule`,
 * garantindo compatibilidade universal em Linux, macOS e Windows sem flags experimentais.
 */
function loadTsModule(entryPath, cache = new Map()) {
  const absPath = path.resolve(entryPath);
  if (cache.has(absPath)) {
    return cache.get(absPath).exports;
  }

  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  cache.set(absPath, mod);

  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const base = path.resolve(path.dirname(absPath), specifier);
      const candidates = [base, `${base}.ts`, `${base}.tsx`, `${base}.js`];
      const target = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!target) {
        throw new Error(`Módulo relativo não encontrado: ${specifier} (a partir de ${absPath})`);
      }
      if (target.endsWith('.ts') || target.endsWith('.tsx')) {
        return loadTsModule(target, cache);
      }
      return require(target);
    }
    return require(specifier);
  };

  const fn = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`,
    { filename: absPath },
  );
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

function renderSvgToRgba(svgString, targetWidth = WIDTH) {
  const resvg = new Resvg(svgString, {
    fitTo: { mode: 'width', value: targetWidth },
    font: { loadSystemFonts: false },
  });
  const rendered = resvg.render();
  return {
    pixels: rendered.pixels,
    width: rendered.width,
    height: rendered.height,
    png: rendered.asPng(),
  };
}

function encodeMp4(slug, renderFrame) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(VIDEOS_DIR, `${slug}.mp4`);
    const ff = spawn(FFMPEG_BIN, [
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${WIDTH}x${HEIGHT}`,
      '-r',
      String(FPS),
      '-i',
      'pipe:0',
      '-an',
      '-c:v',
      'libx264',
      '-profile:v',
      'main',
      '-level',
      '3.1',
      '-pix_fmt',
      'yuv420p',
      '-preset',
      'fast',
      '-crf',
      '23',
      '-movflags',
      '+faststart',
      outPath,
    ]);

    let stderr = '';
    ff.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) {
        const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
        resolve({ outPath, sizeKb });
      } else {
        reject(new Error(`FFmpeg mp4 failed for ${slug}: ${stderr}`));
      }
    });

    (async () => {
      try {
        for (let i = 0; i < FRAMES; i++) {
          const t = i / FRAMES;
          const svg = renderFrame(t);
          const { pixels } = renderSvgToRgba(svg, WIDTH);
          const ok = ff.stdin.write(Buffer.from(pixels));
          if (!ok) {
            await new Promise((r) => ff.stdin.once('drain', r));
          }
        }
        ff.stdin.end();
      } catch (err) {
        ff.kill('SIGKILL');
        reject(err);
      }
    })();
  });
}

function encodeThumbWebp(slug, renderFrame) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(THUMBS_DIR, `${slug}.webp`);
    const svg = renderFrame(THUMB_T);
    const { pixels } = renderSvgToRgba(svg, WIDTH);

    const ff = spawn(FFMPEG_BIN, [
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      `${WIDTH}x${HEIGHT}`,
      '-i',
      'pipe:0',
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      outPath,
    ]);

    let stderr = '';
    ff.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    ff.on('error', reject);
    ff.on('close', (code) => {
      if (code === 0) {
        const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
        resolve({ outPath, sizeKb });
      } else {
        reject(new Error(`FFmpeg webp failed for ${slug}: ${stderr}`));
      }
    });

    ff.stdin.write(Buffer.from(pixels));
    ff.stdin.end();
  });
}

function generatePwaIcons() {
  const makeIconSvg = (size, maskable = false) => {
    const pad = maskable ? size * 0.12 : 0;
    const scale = (size - pad * 2) / 512;
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
        <rect width="${size}" height="${size}" rx="${maskable ? 0 : Math.round(size * 0.22)}" fill="#0F172A" />
        <g transform="translate(${pad}, ${pad}) scale(${scale})">
          <!-- Escudo geométrico DestravaFIT -->
          <path d="M256 54 L424 114 V254 C424 358 352 430 256 462 C160 430 88 358 88 254 V114 Z"
                fill="#1E293B" stroke="#10B981" stroke-width="18" stroke-linejoin="round" />
          <!-- Haltere minimalista de alto contraste -->
          <rect x="166" y="240" width="180" height="32" rx="12" fill="#F8FAFC" />
          <rect x="128" y="186" width="38" height="140" rx="14" fill="#10B981" />
          <rect x="346" y="186" width="38" height="140" rx="14" fill="#10B981" />
          <rect x="102" y="212" width="22" height="88" rx="9" fill="#34D399" />
          <rect x="388" y="212" width="22" height="88" rx="9" fill="#34D399" />
        </g>
      </svg>
    `;
  };

  const specs = [
    { file: 'icon-192.png', size: 192, maskable: false },
    { file: 'icon-512.png', size: 512, maskable: false },
    { file: 'icon-512-maskable.png', size: 512, maskable: true },
    { file: 'apple-touch-icon-180.png', size: 180, maskable: true },
  ];

  for (const spec of specs) {
    const svg = makeIconSvg(spec.size, spec.maskable);
    const { png } = renderSvgToRgba(svg, spec.size);
    fs.writeFileSync(path.join(ICONS_DIR, spec.file), png);
    console.log(`[ICON] ${spec.file} (${spec.size}x${spec.size})`);
  }
}

async function main() {
  const force = process.argv.includes('--force');
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySlugs = onlyArg
    ? new Set(
        onlyArg
          .slice('--only='.length)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      )
    : null;

  const registry = loadTsModule(REGISTRY_ENTRY);
  const allScenes = registry.ALL_EXERCISE_SCENES;
  const renderExerciseFrameSvg = registry.renderExerciseFrameSvg;

  console.log(
    `Motor Anatômico HD (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${FRAMES} quadros = ${(FRAMES / FPS).toFixed(1)}s) — ${allScenes.length} exercícios verificados.`,
  );

  if (force || !fs.existsSync(path.join(ICONS_DIR, 'icon-512.png'))) {
    generatePwaIcons();
  }

  const pending = allScenes.filter((scene) => {
    if (onlySlugs && !onlySlugs.has(scene.slug)) return false;
    if (force) return true;
    const mp4Exists = fs.existsSync(path.join(VIDEOS_DIR, `${scene.slug}.mp4`));
    const thumbExists = fs.existsSync(path.join(THUMBS_DIR, `${scene.slug}.webp`));
    return !mp4Exists || !thumbExists;
  });

  console.log(`Gerando ${pending.length} exercício(s) (concorrência: 4 workers)...`);

  let cursor = 0;
  const CONCURRENCY = 4;
  async function worker() {
    while (cursor < pending.length) {
      const idx = cursor++;
      const scene = pending[idx];
      const renderFrame = (t) => {
        const res = renderExerciseFrameSvg(scene.slug, scene.primaryPerspective, t, {
          width: WIDTH,
          height: HEIGHT,
        });
        if (!res) {
          throw new Error(`Cena não encontrada no registro visual: ${scene.slug}`);
        }
        return res.svg;
      };
      const [mp4, thumb] = await Promise.all([
        encodeMp4(scene.slug, renderFrame),
        encodeThumbWebp(scene.slug, renderFrame),
      ]);
      console.log(
        `[OK ${idx + 1}/${pending.length}] ${scene.slug} (${scene.primaryPerspective}): ${mp4.sizeKb} KB (mp4) | ${thumb.sizeKb} KB (webp)`,
      );
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, pending.length) }, () => worker()));
  console.log(
    `Geração de mídias anatômicas HD concluída! Total verificado no catálogo: ${allScenes.length}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
