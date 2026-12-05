import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { useWorkoutStore } from '@/features/workouts/store/useWorkoutStore';
import { normalizeSupabaseUrl } from '@/shared/platform/supabaseClient';
import { sanitizeSvgMarkup, stripPrototypeKeys } from '@/shared/utils/sanitize';

async function startProductionServer(): Promise<{
  baseUrl: string;
  dbPath: string;
  close: () => Promise<void>;
}> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'destravafit-sec-'));
  const dbPath = path.join(tmpDir, 'sec-test.db');

  const proc: ChildProcess = spawn('node', [path.join(process.cwd(), 'server', 'index.mjs')], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'production',
      HOST: '127.0.0.1',
      PORT: '0',
      DESTRAVAFIT_DB_PATH: dbPath,
      AUTH_SESSION_SECRET: 'test-production-secret-key-at-least-32-chars-long-0123456789',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const baseUrl = await new Promise<string>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timeout ao iniciar servidor de segurança')), 10000);
    proc.stdout?.on('data', (chunk) => {
      const text = String(chunk);
      const match = text.match(/READY:(\d+)/);
      if (match) {
        clearTimeout(timer);
        resolve(`http://127.0.0.1:${match[1]}`);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Servidor encerrou inesperadamente (code=${code})`));
    });
  });

  return {
    baseUrl,
    dbPath,
    close: () =>
      new Promise<void>((resolve) => {
        proc.once('exit', () => {
          fs.rmSync(tmpDir, { recursive: true, force: true });
          resolve();
        });
        proc.kill('SIGTERM');
      }),
  };
}

describe('Auditoria de Segurança (Frontend, API, Banco de Dados, CSRF/CORS, Rate Limit e IDOR)', () => {
  let srv: { baseUrl: string; dbPath: string; close: () => Promise<void> };

  beforeAll(async () => {
    srv = await startProductionServer();
  });

  afterAll(async () => {
    await srv.close();
  });

  it('sanitiza SVG contra scripts, foreignObject, handlers on* e URIs javascript:', () => {
    const malicious =
      '<svg viewBox="0 0 100 100" onload="alert(1)"><script>alert(2)</script><foreignObject><img src=x onerror=alert(3)></foreignObject><a xlink:href="javascript:alert(4)"><circle cx="50" cy="50" r="20" onclick="evil()"/></a></svg>';
    const clean = sanitizeSvgMarkup(malicious);
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/<foreignObject/i);
    expect(clean).not.toMatch(/onload=/i);
    expect(clean).not.toMatch(/onclick=/i);
    expect(clean).not.toMatch(/javascript:/i);
    expect(clean).toContain('<circle cx="50" cy="50" r="20"');
  });

  it('bloqueia Prototype Pollution e arquivos gigantes na restauração de Backup JSON', () => {
    const raw = JSON.parse(
      '{"exerciseWeights":{"supino-reto":"40 kg","__proto__":"pwn","constructor":"pwn"},"workoutHistory":[{"id":"h1","workoutId":"w1","workoutName":"Treino A","completedAt":"2026-12-01T10:00:00Z","durationMinutes":45,"completedCount":5,"totalCount":5},{"malformed":true}]}',
    );
    const cleaned = stripPrototypeKeys(raw) as Record<string, Record<string, string>>;
    expect(Object.prototype.hasOwnProperty.call(cleaned.exerciseWeights, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(cleaned.exerciseWeights, 'constructor')).toBe(false);
    expect(cleaned.exerciseWeights['supino-reto']).toBe('40 kg');

    // Testa rejeição de payload > 2 MB no store
    const oversized = 'x'.repeat(2_100_000);
    const resTooBig = useWorkoutStore.getState().importBackupJson(oversized);
    expect(resTooBig.ok).toBe(false);
    expect(resTooBig.message).toMatch(/2 MB/i);

    // Testa limpeza de registros inválidos no backup
    const resClean = useWorkoutStore.getState().importBackupJson(JSON.stringify(raw));
    expect(resClean.ok).toBe(true);
    expect(useWorkoutStore.getState().workoutHistory).toHaveLength(1);
    expect(useWorkoutStore.getState().exerciseWeights['supino-reto']).toBe('40 kg');
  });

  it('normaliza corretamente URLs do projeto Supabase removendo subpaths e links do dashboard', () => {
    expect(normalizeSupabaseUrl('https://abc123.supabase.co/rest/v1')).toBe(
      'https://abc123.supabase.co',
    );
    expect(normalizeSupabaseUrl('https://supabase.com/dashboard/project/xyz789/settings/api')).toBe(
      'https://xyz789.supabase.co',
    );
    expect(normalizeSupabaseUrl('  https://okproj.supabase.co/  ')).toBe(
      'https://okproj.supabase.co',
    );
  });

  it('bloqueia origens externas não autorizadas (CORS/CSRF), aplica cabeçalhos de segurança e não vaza devResetToken em produção', async () => {
    // Preflight cross-origin malicioso
    const optRes = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil-attacker.example' },
    });
    expect(optRes.status).toBe(403);
    expect(optRes.headers.get('access-control-allow-origin')).toBeNull();

    // POST cross-origin malicioso bloqueado (defesa ativa contra CSRF)
    const csrfRes = await fetch(`${srv.baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      body: JSON.stringify({ email: 'vitima@destravafit.test' }),
    });
    expect(csrfRes.status).toBe(403);
    expect(csrfRes.headers.get('access-control-allow-origin')).toBeNull();

    // Cabeçalhos de segurança na resposta da API
    const health = await fetch(`${srv.baseUrl}/api/health`);
    expect(health.status).toBe(200);
    expect(health.headers.get('x-content-type-options')).toBe('nosniff');
    expect(health.headers.get('x-frame-options')).toBe('DENY');
    expect(health.headers.get('cache-control')).toContain('no-store');
  });

  it('garante isolamento estrito entre 2 contas (anti-IDOR), resistência a SQL Injection, anti-Mass Assignment e URI malformada', async () => {
    // Cria Conta A e Conta B
    const regA = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Conta A Segura',
        email: 'contaa@sec.test',
        password: 'PasswordA123',
        acceptedTerms: true,
      }),
    });
    expect(regA.status).toBe(201);
    const dataA = (await regA.json()) as { accessToken: string };

    const regB = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Conta B Segura',
        email: 'contab@sec.test',
        password: 'PasswordB123',
        acceptedTerms: true,
      }),
    });
    expect(regB.status).toBe(201);
    const dataB = (await regB.json()) as { accessToken: string };

    // Conta A cria ficha e registro de histórico
    const wkA = {
      id: 'wk-privada-a',
      name: 'Treino Privado A',
      description: 'Somente Conta A',
      targetLevel: 'iniciante',
      items: [
        {
          id: 'item-1',
          exerciseId: 'supino-reto',
          sets: 3,
          reps: '10-12',
          restSeconds: 60,
          notes: '',
        },
      ],
    };
    const putA = await fetch(`${srv.baseUrl}/api/me/workouts/wk-privada-a`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataA.accessToken}`,
      },
      body: JSON.stringify(wkA),
    });
    expect(putA.status).toBe(200);

    const histA = await fetch(`${srv.baseUrl}/api/me/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataA.accessToken}`,
      },
      body: JSON.stringify({
        id: 'hist-privado-a',
        workoutId: 'wk-privada-a',
        workoutName: 'Treino Privado A',
        completedAt: new Date().toISOString(),
        durationMinutes: 40,
        completedCount: 1,
        totalCount: 1,
      }),
    });
    expect(histA.status).toBe(201);

    // Conta B tenta LER, ALTERAR, EXCLUIR e SOBRESCREVER dados da Conta A -> TODOS 403 Forbidden
    const idorGet = await fetch(`${srv.baseUrl}/api/me/workouts/wk-privada-a`, {
      headers: { Authorization: `Bearer ${dataB.accessToken}` },
    });
    expect(idorGet.status).toBe(403);

    const idorPut = await fetch(`${srv.baseUrl}/api/me/workouts/wk-privada-a`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataB.accessToken}`,
      },
      body: JSON.stringify({ ...wkA, name: 'Sequestrado por B' }),
    });
    expect(idorPut.status).toBe(403);

    const idorDelete = await fetch(`${srv.baseUrl}/api/me/workouts/wk-privada-a`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${dataB.accessToken}` },
    });
    expect(idorDelete.status).toBe(403);

    const idorBulk = await fetch(`${srv.baseUrl}/api/me/workouts`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataB.accessToken}`,
      },
      body: JSON.stringify({ workouts: [{ ...wkA, name: 'Bulk Hijack' }] }),
    });
    expect(idorBulk.status).toBe(403);

    const idorHist = await fetch(`${srv.baseUrl}/api/me/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataB.accessToken}`,
      },
      body: JSON.stringify({
        id: 'hist-privado-a',
        workoutId: 'wk-b',
        workoutName: 'Hijack',
        completedAt: new Date().toISOString(),
        durationMinutes: 10,
        completedCount: 1,
        totalCount: 1,
      }),
    });
    expect(idorHist.status).toBe(403);

    // Mass Assignment + Prototype Pollution em PATCH /api/me/profile
    const massAssign = await fetch(`${srv.baseUrl}/api/me/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${dataA.accessToken}`,
      },
      body: '{"preferences":{"theme":"dark","isAdmin":true,"__proto__":{"polluted":true}}}',
    });
    expect(massAssign.status).toBe(200);
    const profJson = (await massAssign.json()) as {
      profile: { preferences: Record<string, unknown> };
    };
    expect(profJson.profile.preferences.theme).toBe('dark');
    expect(profJson.profile.preferences.isAdmin).toBeUndefined();

    // URI malformada retorna 400 (não 500)
    const badUri = await fetch(`${srv.baseUrl}/api/me/workouts/%E0%A4%A`, {
      headers: { Authorization: `Bearer ${dataA.accessToken}` },
    });
    expect(badUri.status).toBe(400);

    // SQL Injection no login falha com segurança
    const sqli = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: "' OR '1'='1' --@sec.test", password: 'PasswordA123' }),
    });
    expect([400, 401]).toContain(sqli.status);

    // Recuperação de senha com exposeDevResetToken=false NUNCA expõe devResetToken
    const forgot = await fetch(`${srv.baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'contaa@sec.test' }),
    });
    expect(forgot.status).toBe(200);
    const forgotBody = (await forgot.json()) as Record<string, unknown>;
    expect(forgotBody.devResetToken).toBeUndefined();
  });

  it('aplica Rate Limiting (HTTP 429 + Retry-After) contra força bruta no login e configura CSP em produção', async () => {
    const firebaseCfg = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'firebase.json'), 'utf8'),
    ) as { hosting: { headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }> } };
    const globalHeaders = firebaseCfg.hosting.headers.find((h) => h.source === '**')?.headers ?? [];
    const csp = globalHeaders.find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(globalHeaders.find((h) => h.key === 'X-Frame-Options')?.value).toBe('DENY');

    if (fs.existsSync(path.join(process.cwd(), 'dist', 'index.html'))) {
      const pageRes = await fetch(`${srv.baseUrl}/`);
      expect(pageRes.status).toBe(200);
      expect(pageRes.headers.get('content-security-policy')).toContain("default-src 'self'");
      expect(pageRes.headers.get('x-frame-options')).toBe('DENY');
    }

    const email = 'bruteforce@sec.test';
    for (let i = 0; i < 15; i++) {
      const res = await fetch(`${srv.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: `Errada${i}99` }),
      });
      expect(res.status).toBe(401);
    }

    const blocked = await fetch(`${srv.baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'ErradaFinal99' }),
    });
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
  });
});
