import { z } from 'zod';
import { DestravaDatabase } from './database.mjs';
import {
  COOKIE_ACCESS,
  COOKIE_REFRESH,
  buildClearSessionCookies,
  buildSessionCookies,
  isValidEmail,
  normalizeEmail,
  parseCookies,
  validateStrongPassword,
} from './security.mjs';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

const RegisterBodySchema = z.object({
  fullName: z.string().trim().min(2, 'Informe seu nome completo (mínimo 2 caracteres).').max(120),
  email: z.string().trim().min(3, 'Informe um e-mail válido.').max(254),
  password: z.string().min(1, 'Informe uma senha.'),
  acceptedTerms: z.boolean().refine((v) => v === true, {
    message: 'É necessário aceitar os Termos de Uso e a Política de Privacidade.',
  }),
});

const LoginBodySchema = z.object({
  email: z.string().trim().min(3, 'Informe seu e-mail.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

const ForgotPasswordBodySchema = z.object({
  email: z.string().trim().min(3, 'Informe seu e-mail.'),
});

const ResetPasswordBodySchema = z.object({
  token: z.string().trim().min(8, 'Informe o código/link de recuperação válido.'),
  newPassword: z.string().min(1, 'Informe a nova senha.'),
});

const ChangePasswordBodySchema = z.object({
  currentPassword: z.string().min(1, 'Informe sua senha atual.'),
  newPassword: z.string().min(1, 'Informe a nova senha.'),
});

const ProfilePatchSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  fitnessGoal: z.string().trim().min(1).max(64).optional(),
  experienceLevel: z.enum(['iniciante', 'intermediario', 'avancado']).optional(),
  priorityMuscles: z.array(z.string().trim().min(1).max(48)).max(18).optional(),
  preferences: z
    .object({
      theme: z.enum(['light', 'dark']).optional(),
      restTimerSound: z.boolean().optional(),
      safetyNoticeAccepted: z.boolean().optional(),
    })
    .optional(),
});

const WorkoutItemBodySchema = z.object({
  id: z.string().min(1).max(120),
  exerciseId: z.string().min(1).max(120),
  sets: z.number().int().min(1).max(20),
  reps: z.string().min(1).max(24),
  restSeconds: z.number().int().min(15).max(600),
  notes: z.string().max(220).optional().default(''),
});

const WorkoutBodySchema = z.object({
  id: z.string().min(1).max(120),
  name: z.string().trim().min(1).max(120),
  description: z.string().max(400).optional().default(''),
  isTemplate: z.boolean().optional().default(false),
  fromPlanId: z.string().max(120).optional(),
  targetLevel: z.enum(['iniciante', 'intermediario', 'avancado']).optional().default('iniciante'),
  items: z.array(WorkoutItemBodySchema).max(50),
  workedMuscles: z.array(z.string().max(48)).max(24).optional(),
  cardio: z.record(z.string(), z.unknown()).optional(),
  estimatedStrengthMinutes: z.number().min(0).max(600).optional(),
  estimatedCardioMinutes: z.number().min(0).max(600).optional(),
  estimatedTotalMinutes: z.number().min(0).max(600).optional(),
  dayRoleKey: z.string().max(64).optional(),
  createdAt: z.string().max(64).optional(),
  updatedAt: z.string().max(64).optional(),
});

const HistoryRecordSchema = z.object({
  id: z.string().min(1).max(120),
  workoutId: z.string().min(1).max(120),
  workoutName: z.string().min(1).max(160),
  completedAt: z.string().min(1).max(64),
  durationMinutes: z.number().min(1).max(600),
  completedCount: z.number().min(0).max(200),
  totalCount: z.number().min(0).max(200),
  exercisesPerformed: z
    .array(
      z.object({
        exerciseId: z.string().max(120),
        exerciseName: z.string().max(160),
        targetSets: z.number().int().min(1).max(30).optional(),
        completedSets: z.number().int().min(0).max(30),
        actualReps: z.string().max(40).optional(),
        weightUsed: z.string().max(24).optional(),
      }),
    )
    .max(60)
    .optional()
    .default([]),
});

const DANGEROUS_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripDangerousKeys(value) {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [k, v] of Object.entries(value)) {
      if (DANGEROUS_JSON_KEYS.has(k)) continue;
      clean[k] = stripDangerousKeys(v);
    }
    return clean;
  }
  return value;
}

function safeDecodeParam(raw) {
  try {
    const decoded = decodeURIComponent(raw).trim();
    if (!decoded || decoded.length > 120) return null;
    return decoded;
  } catch {
    return null;
  }
}

function isLocalDevOrigin(origin) {
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol === 'capacitor:' || parsed.protocol === 'ionic:') return true;
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    return false;
  } catch {
    return false;
  }
}

function createSlidingWindowRateLimiter() {
  const buckets = new Map();
  let ops = 0;

  return {
    consume(key, maxHits, windowMs) {
      const now = Date.now();
      ops++;
      if (ops % 200 === 0 && buckets.size > 500) {
        for (const [k, arr] of buckets.entries()) {
          if (arr.length === 0 || arr[arr.length - 1] < now - windowMs) {
            buckets.delete(k);
          }
        }
      }
      const cutoff = now - windowMs;
      const existing = (buckets.get(key) || []).filter((ts) => ts > cutoff);
      if (existing.length >= maxHits) {
        const retryAfterSec = Math.max(1, Math.ceil((existing[0] + windowMs - now) / 1000));
        buckets.set(key, existing);
        return { allowed: false, retryAfterSec };
      }
      existing.push(now);
      buckets.set(key, existing);
      return { allowed: true, retryAfterSec: 0 };
    },
  };
}

function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  return String(req.socket?.remoteAddress || 'unknown').slice(0, 64);
}

function sendJson(res, statusCode, data, extraHeaders = {}) {
  const payload = JSON.stringify(data);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  for (const [k, v] of Object.entries(extraHeaders)) {
    if (v !== undefined) {
      res.setHeader(k, v);
    }
  }
  res.end(payload);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload muito grande.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(stripDangerousKeys(JSON.parse(raw)));
      } catch {
        reject(Object.assign(new Error('JSON inválido no corpo da requisição.'), { statusCode: 400 }));
      }
    });

    req.on('error', (err) => reject(err));
  });
}

function extractTokens(req, bodyRefreshToken) {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization;
  let bearer = null;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    bearer = authHeader.slice(7).trim() || null;
  }
  const accessToken = bearer || cookies[COOKIE_ACCESS] || null;
  const refreshToken =
    (typeof bodyRefreshToken === 'string' && bodyRefreshToken.trim()) ||
    cookies[COOKIE_REFRESH] ||
    null;
  return { accessToken, refreshToken };
}

function isHttpsRequest(req) {
  return (
    req.headers['x-forwarded-proto'] === 'https' ||
    Boolean(req.socket && 'encrypted' in req.socket && req.socket.encrypted)
  );
}

/**
 * Cria o middleware HTTP/Connect completo da API DestravaFIT com banco SQLite persistente.
 * Pode ser acoplado tanto ao servidor Vite (dev/preview) quanto ao servidor Node standalone.
 */
export function createDestravaApi(options = {}) {
  const db = options.db ?? new DestravaDatabase(options.dbPath);
  const isProd = process.env.NODE_ENV === 'production';
  const exposeDevResetToken =
    options.exposeDevResetToken ?? (!isProd && process.env.DESTRAVAFIT_HIDE_DEV_TOKEN !== 'true');
  const rateLimiter = createSlidingWindowRateLimiter();
  const rateLimitEnabled = options.rateLimit !== false;
  const loginMaxAttempts = options.loginMaxAttempts ?? 15;
  const registerMaxAttempts = options.registerMaxAttempts ?? 10;
  const resetMaxAttempts = options.resetMaxAttempts ?? 8;
  const rateWindowMs = options.rateWindowMs ?? 15 * 60 * 1000;

  function enforceRateLimit(res, key, maxHits) {
    if (!rateLimitEnabled) return true;
    const check = rateLimiter.consume(key, maxHits, rateWindowMs);
    if (!check.allowed) {
      sendJson(
        res,
        429,
        { error: 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.' },
        { 'Retry-After': String(check.retryAfterSec) },
      );
      return false;
    }
    return true;
  }

  function resolveAuth(req) {
    const { accessToken, refreshToken } = extractTokens(req);
    if (accessToken) {
      const verified = db.verifyAccessToken(accessToken);
      if (verified) {
        return {
          ...verified,
          accessToken,
          refreshToken,
          rotatedCookies: null,
        };
      }
    }
    if (refreshToken) {
      const rotated = db.rotateSessionByRefreshToken(refreshToken, req.headers['user-agent'] || '');
      if (rotated) {
        return {
          sessionId: rotated.sessionId,
          user: rotated.user,
          accessToken: rotated.accessToken,
          refreshToken: rotated.refreshToken,
          rotatedCookies: buildSessionCookies(
            rotated.accessToken,
            rotated.refreshToken,
            isHttpsRequest(req),
          ),
        };
      }
    }
    return null;
  }

  function isOriginAllowed(req, origin) {
    if (!origin) return true;
    const reqHost = req.headers.host || 'localhost';
    const sameOriginHttp = `http://${reqHost}`;
    const sameOriginHttps = `https://${reqHost}`;
    if (origin === sameOriginHttp || origin === sameOriginHttps) {
      return true;
    }
    const allowedOriginsRaw = (
      options.corsAllowedOrigins ?? process.env.CORS_ALLOWED_ORIGINS ?? ''
    ).trim();
    if (allowedOriginsRaw) {
      const allowedList = allowedOriginsRaw
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return allowedList.includes(origin);
    }
    // Sem CORS_ALLOWED_ORIGINS explícito: libera apenas origens locais/LAN fora de produção
    return !isProd && isLocalDevOrigin(origin);
  }

  async function middleware(req, res, next) {
    const fullUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = fullUrl.pathname;

    if (!pathname.startsWith('/api/')) {
      if (typeof next === 'function') {
        next();
        return;
      }
      sendJson(res, 404, { error: 'Rota não encontrada.' });
      return;
    }

    const method = (req.method || 'GET').toUpperCase();
    const origin = req.headers.origin;
    const originAllowed = isOriginAllowed(req, origin);

    if (origin && originAllowed) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    if (method === 'OPTIONS') {
      res.statusCode = originAllowed ? 204 : 403;
      res.end();
      return;
    }

    // Proteção ativa contra CSRF em operações de escrita cross-origin não autorizadas
    if (origin && !originAllowed && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      sendJson(res, 403, { error: 'Origem da requisição não autorizada.' });
      return;
    }

    try {
      if (pathname === '/api/health' && method === 'GET') {
        sendJson(res, 200, { ok: true, backend: 'sqlite', timestamp: new Date().toISOString() });
        return;
      }

      // =====================================================================
      // ROTAS PÚBLICAS DE AUTENTICAÇÃO
      // =====================================================================

      if (pathname === '/api/auth/register' && method === 'POST') {
        const ip = getClientIp(req);
        if (!enforceRateLimit(res, `reg:${ip}`, registerMaxAttempts)) return;
        const rawBody = await readJsonBody(req);
        const parsed = RegisterBodySchema.safeParse(rawBody);
        if (!parsed.success) {
          sendJson(res, 400, { error: parsed.error.issues[0]?.message ?? 'Dados de cadastro inválidos.' });
          return;
        }
        const { fullName, email, password } = parsed.data;
        if (!isValidEmail(email)) {
          sendJson(res, 400, { error: 'Formato de e-mail inválido.' });
          return;
        }
        const pwdError = validateStrongPassword(password);
        if (pwdError) {
          sendJson(res, 400, { error: pwdError });
          return;
        }

        const created = db.createUser({ fullName, email, password });
        if (created.error === 'EMAIL_EXISTS') {
          sendJson(res, 409, { error: 'Este e-mail já está cadastrado. Tente fazer login ou recuperar sua senha.' });
          return;
        }

        const session = db.createSession(created.user.id, req.headers['user-agent'] || '');
        const profile = db.getUserProfile(created.user.id);
        const cookies = buildSessionCookies(
          session.accessToken,
          session.refreshToken,
          isHttpsRequest(req),
        );

        sendJson(
          res,
          201,
          {
            user: created.user,
            profile,
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
            expiresAt: session.expiresAt,
          },
          { 'Set-Cookie': cookies },
        );
        return;
      }

      if (pathname === '/api/auth/login' && method === 'POST') {
        const ip = getClientIp(req);
        const rawBody = await readJsonBody(req);
        const parsed = LoginBodySchema.safeParse(rawBody);
        if (!parsed.success) {
          sendJson(res, 400, { error: parsed.error.issues[0]?.message ?? 'Informe e-mail e senha.' });
          return;
        }
        const { email, password } = parsed.data;
        if (!isValidEmail(email)) {
          sendJson(res, 400, { error: 'Informe um e-mail válido.' });
          return;
        }
        const cleanEmailKey = normalizeEmail(email);
        if (!enforceRateLimit(res, `login:${ip}:${cleanEmailKey}`, loginMaxAttempts)) return;

        const user = db.authenticateUser(email, password);
        if (!user) {
          sendJson(res, 401, { error: 'E-mail ou senha incorretos.' });
          return;
        }

        const session = db.createSession(user.id, req.headers['user-agent'] || '');
        const profile = db.getUserProfile(user.id);
        const cookies = buildSessionCookies(
          session.accessToken,
          session.refreshToken,
          isHttpsRequest(req),
        );

        sendJson(
          res,
          200,
          {
            user,
            profile,
            accessToken: session.accessToken,
            refreshToken: session.refreshToken,
            expiresAt: session.expiresAt,
          },
          { 'Set-Cookie': cookies },
        );
        return;
      }

      if (pathname === '/api/auth/refresh' && method === 'POST') {
        const ip = getClientIp(req);
        if (!enforceRateLimit(res, `refresh:${ip}`, 60)) return;
        const rawBody = await readJsonBody(req);
        const { refreshToken } = extractTokens(req, rawBody?.refreshToken);
        if (!refreshToken) {
          sendJson(res, 401, { error: 'Sessão expirada. Faça login novamente.' });
          return;
        }
        const rotated = db.rotateSessionByRefreshToken(refreshToken, req.headers['user-agent'] || '');
        if (!rotated) {
          sendJson(
            res,
            401,
            { error: 'Sessão inválida ou expirada. Faça login novamente.' },
            { 'Set-Cookie': buildClearSessionCookies(isHttpsRequest(req)) },
          );
          return;
        }
        const profile = db.getUserProfile(rotated.user.id);
        const cookies = buildSessionCookies(
          rotated.accessToken,
          rotated.refreshToken,
          isHttpsRequest(req),
        );
        sendJson(
          res,
          200,
          {
            user: rotated.user,
            profile,
            accessToken: rotated.accessToken,
            refreshToken: rotated.refreshToken,
            expiresAt: rotated.expiresAt,
          },
          { 'Set-Cookie': cookies },
        );
        return;
      }

      if (pathname === '/api/auth/logout' && method === 'POST') {
        const rawBody = await readJsonBody(req);
        const { accessToken, refreshToken } = extractTokens(req, rawBody?.refreshToken);
        db.revokeSessionByTokens(accessToken, refreshToken);
        sendJson(
          res,
          200,
          { ok: true },
          { 'Set-Cookie': buildClearSessionCookies(isHttpsRequest(req)) },
        );
        return;
      }

      if (pathname === '/api/auth/session' && method === 'GET') {
        const auth = resolveAuth(req);
        if (!auth) {
          sendJson(res, 200, { authenticated: false, user: null, profile: null });
          return;
        }
        const profile = db.getUserProfile(auth.user.id);
        sendJson(
          res,
          200,
          {
            authenticated: true,
            user: auth.user,
            profile,
            accessToken: auth.accessToken,
          },
          auth.rotatedCookies ? { 'Set-Cookie': auth.rotatedCookies } : {},
        );
        return;
      }

      if (pathname === '/api/auth/forgot-password' && method === 'POST') {
        const ip = getClientIp(req);
        if (!enforceRateLimit(res, `forgot:${ip}`, resetMaxAttempts)) return;
        const rawBody = await readJsonBody(req);
        const parsed = ForgotPasswordBodySchema.safeParse(rawBody);
        if (!parsed.success || !isValidEmail(parsed.data.email)) {
          sendJson(res, 400, { error: 'Informe um endereço de e-mail válido.' });
          return;
        }

        const cleanEmail = normalizeEmail(parsed.data.email);
        const reset = db.createPasswordResetToken(cleanEmail);

        if (reset && exposeDevResetToken) {
          console.info(
            `[DestravaFIT Auth] Recuperação de senha solicitada para ${reset.email}. Link: /redefinir-senha?token=${reset.token}`,
          );
        }

        // Resposta segura (não expõe em produção se o e-mail existe ou não)
        sendJson(res, 200, {
          ok: true,
          message:
            'Se o e-mail estiver cadastrado, enviamos as instruções para redefinir sua senha.',
          ...(reset && exposeDevResetToken ? { devResetToken: reset.token } : {}),
        });
        return;
      }

      if (pathname === '/api/auth/reset-password' && method === 'POST') {
        const ip = getClientIp(req);
        if (!enforceRateLimit(res, `reset:${ip}`, resetMaxAttempts)) return;
        const rawBody = await readJsonBody(req);
        const parsed = ResetPasswordBodySchema.safeParse(rawBody);
        if (!parsed.success) {
          sendJson(res, 400, { error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' });
          return;
        }
        const pwdError = validateStrongPassword(parsed.data.newPassword);
        if (pwdError) {
          sendJson(res, 400, { error: pwdError });
          return;
        }

        const resReset = db.resetPasswordWithToken(parsed.data.token, parsed.data.newPassword);
        if (!resReset.ok) {
          sendJson(res, 400, { error: resReset.error });
          return;
        }

        sendJson(
          res,
          200,
          { ok: true, message: 'Senha redefinida com sucesso! Faça login com sua nova senha.' },
          { 'Set-Cookie': buildClearSessionCookies(isHttpsRequest(req)) },
        );
        return;
      }

      // =====================================================================
      // ROTAS PRIVADAS — EXIGEM SESSÃO AUTENTICADA E ISOLAM POR auth.user.id
      // =====================================================================

      const auth = resolveAuth(req);
      if (!auth) {
        sendJson(res, 401, { error: 'Não autorizado. Faça login para continuar.' });
        return;
      }

      const authHeaders = auth.rotatedCookies ? { 'Set-Cookie': auth.rotatedCookies } : {};
      const userId = auth.user.id;

      if (pathname === '/api/auth/change-password' && method === 'POST') {
        if (!enforceRateLimit(res, `chpwd:${userId}`, resetMaxAttempts)) return;
        const rawBody = await readJsonBody(req);
        const parsed = ChangePasswordBodySchema.safeParse(rawBody);
        if (!parsed.success) {
          sendJson(res, 400, { error: parsed.error.issues[0]?.message ?? 'Dados inválidos.' }, authHeaders);
          return;
        }
        const pwdError = validateStrongPassword(parsed.data.newPassword);
        if (pwdError) {
          sendJson(res, 400, { error: pwdError }, authHeaders);
          return;
        }
        const result = db.changePassword(
          userId,
          parsed.data.currentPassword,
          parsed.data.newPassword,
          auth.sessionId,
        );
        if (!result.ok) {
          sendJson(res, 400, { error: result.error }, authHeaders);
          return;
        }
        sendJson(res, 200, { ok: true, message: 'Senha alterada com sucesso.' }, authHeaders);
        return;
      }

      if (pathname === '/api/me/bootstrap' && method === 'GET') {
        const snapshot = db.getBootstrapSnapshot(userId);
        sendJson(res, 200, snapshot, authHeaders);
        return;
      }

      if (pathname === '/api/me/profile' && method === 'PATCH') {
        const rawBody = await readJsonBody(req);
        const parsed = ProfilePatchSchema.safeParse(rawBody ?? {});
        if (!parsed.success) {
          sendJson(res, 400, { error: 'Dados de perfil inválidos.' }, authHeaders);
          return;
        }
        const updated = db.updateUserProfile(userId, parsed.data);
        if (!updated) {
          sendJson(res, 404, { error: 'Perfil não encontrado.' }, authHeaders);
          return;
        }
        sendJson(res, 200, { profile: updated }, authHeaders);
        return;
      }

      if (pathname === '/api/me/plan' && method === 'PUT') {
        const rawBody = await readJsonBody(req);
        if (!rawBody?.plan || typeof rawBody.plan !== 'object' || typeof rawBody.plan.id !== 'string' || !rawBody.plan.id.trim()) {
          sendJson(res, 400, { error: 'Objeto do plano inválido.' }, authHeaders);
          return;
        }
        const historyEntry = db.savePlanForUser(
          userId,
          rawBody.plan,
          typeof rawBody.changeType === 'string' ? rawBody.changeType.slice(0, 32) : 'created',
          typeof rawBody.summary === 'string' ? rawBody.summary.slice(0, 240) : '',
        );
        sendJson(res, 200, { ok: true, historyEntry }, authHeaders);
        return;
      }

      if (pathname === '/api/me/plan' && method === 'DELETE') {
        db.clearPlanForUser(userId);
        sendJson(res, 200, { ok: true }, authHeaders);
        return;
      }

      if (pathname === '/api/me/workouts' && method === 'PUT') {
        const rawBody = await readJsonBody(req);
        if (!Array.isArray(rawBody?.workouts) || rawBody.workouts.length > 60) {
          sendJson(res, 400, { error: 'Lista de fichas inválida ou acima do limite permitido (60).' }, authHeaders);
          return;
        }
        const valid = [];
        for (const item of rawBody.workouts) {
          const parsed = WorkoutBodySchema.safeParse(item);
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Uma ou mais fichas possuem formato inválido.' }, authHeaders);
            return;
          }
          valid.push(parsed.data);
        }
        const result = db.replaceAllWorkoutsForUser(userId, valid);
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error }, authHeaders);
          return;
        }
        sendJson(res, 200, { ok: true }, authHeaders);
        return;
      }

      const workoutMatch = pathname.match(/^\/api\/me\/workouts\/([^/]+)$/);
      if (workoutMatch) {
        const workoutId = safeDecodeParam(workoutMatch[1]);
        if (!workoutId) {
          sendJson(res, 400, { error: 'Identificador de ficha inválido.' }, authHeaders);
          return;
        }
        if (method === 'GET') {
          const resGet = db.getWorkoutForUser(userId, workoutId);
          if (resGet.status === 403) {
            sendJson(res, 403, { error: 'Acesso negado: esta ficha pertence a outra conta.' }, authHeaders);
            return;
          }
          if (resGet.status === 404) {
            sendJson(res, 404, { error: 'Ficha não encontrada.' }, authHeaders);
            return;
          }
          sendJson(res, 200, { workout: resGet.workout }, authHeaders);
          return;
        }
        if (method === 'PUT') {
          const rawBody = await readJsonBody(req);
          const parsed = WorkoutBodySchema.safeParse({ ...rawBody, id: workoutId });
          if (!parsed.success) {
            sendJson(res, 400, { error: 'Dados da ficha inválidos.' }, authHeaders);
            return;
          }
          const result = db.upsertWorkoutForUser(userId, parsed.data);
          if (!result.ok) {
            sendJson(res, result.status, { error: result.error }, authHeaders);
            return;
          }
          sendJson(res, 200, { workout: result.workout }, authHeaders);
          return;
        }
        if (method === 'DELETE') {
          const result = db.deleteWorkoutForUser(userId, workoutId);
          if (!result.ok) {
            sendJson(res, result.status, { error: result.error }, authHeaders);
            return;
          }
          sendJson(res, 200, { ok: true }, authHeaders);
          return;
        }
      }

      if (pathname === '/api/me/active-session' && method === 'PUT') {
        const rawBody = await readJsonBody(req);
        if (!rawBody?.session || typeof rawBody.session !== 'object' || typeof rawBody.session.workoutId !== 'string') {
          sendJson(res, 400, { error: 'Sessão ativa inválida.' }, authHeaders);
          return;
        }
        db.saveActiveSession(userId, rawBody.session);
        sendJson(res, 200, { ok: true }, authHeaders);
        return;
      }

      if (pathname === '/api/me/active-session' && method === 'DELETE') {
        db.clearActiveSession(userId);
        sendJson(res, 200, { ok: true }, authHeaders);
        return;
      }

      if (pathname === '/api/me/history' && method === 'POST') {
        const rawBody = await readJsonBody(req);
        const parsed = HistoryRecordSchema.safeParse(rawBody);
        if (!parsed.success) {
          sendJson(res, 400, { error: 'Registro de treino concluído inválido.' }, authHeaders);
          return;
        }
        const result = db.addWorkoutHistory(userId, parsed.data);
        if (!result.ok) {
          sendJson(res, result.status, { error: result.error }, authHeaders);
          return;
        }
        sendJson(res, 201, { ok: true }, authHeaders);
        return;
      }

      const favMatch = pathname.match(/^\/api\/me\/favorites\/([^/]+)$/);
      if (favMatch) {
        const exerciseId = safeDecodeParam(favMatch[1]);
        if (!exerciseId) {
          sendJson(res, 400, { error: 'Identificador de exercício inválido.' }, authHeaders);
          return;
        }
        if (method === 'PUT') {
          db.setFavorite(userId, exerciseId, true);
          sendJson(res, 200, { ok: true }, authHeaders);
          return;
        }
        if (method === 'DELETE') {
          db.setFavorite(userId, exerciseId, false);
          sendJson(res, 200, { ok: true }, authHeaders);
          return;
        }
      }

      const weightMatch = pathname.match(/^\/api\/me\/weights\/([^/]+)$/);
      if (weightMatch) {
        const exerciseId = safeDecodeParam(weightMatch[1]);
        if (!exerciseId) {
          sendJson(res, 400, { error: 'Identificador de exercício inválido.' }, authHeaders);
          return;
        }
        if (method === 'PUT') {
          const rawBody = await readJsonBody(req);
          db.setExerciseWeight(userId, exerciseId, rawBody?.weightLabel ?? '');
          sendJson(res, 200, { ok: true }, authHeaders);
          return;
        }
        if (method === 'DELETE') {
          db.setExerciseWeight(userId, exerciseId, '');
          sendJson(res, 200, { ok: true }, authHeaders);
          return;
        }
      }

      if (pathname === '/api/me/migrate-legacy' && method === 'POST') {
        const rawBody = await readJsonBody(req);
        const safePayload = {
          userWorkouts: Array.isArray(rawBody?.userWorkouts) ? rawBody.userWorkouts.slice(0, 60) : [],
          workoutHistory: Array.isArray(rawBody?.workoutHistory) ? rawBody.workoutHistory.slice(0, 200) : [],
          favoriteExerciseIds: Array.isArray(rawBody?.favoriteExerciseIds) ? rawBody.favoriteExerciseIds.slice(0, 200) : [],
          exerciseWeights:
            rawBody?.exerciseWeights && typeof rawBody.exerciseWeights === 'object'
              ? Object.fromEntries(Object.entries(rawBody.exerciseWeights).slice(0, 200))
              : {},
          savedPlan: rawBody?.savedPlan && typeof rawBody.savedPlan === 'object' ? rawBody.savedPlan : null,
        };
        const result = db.migrateLegacyDataForUser(userId, safePayload);
        sendJson(res, 200, result, authHeaders);
        return;
      }

      sendJson(res, 404, { error: 'Endpoint não encontrado.' }, authHeaders);
    } catch (err) {
      const status = err && typeof err.statusCode === 'number' ? err.statusCode : 500;
      const message =
        status < 500 && err instanceof Error
          ? err.message
          : 'Erro interno no servidor ao processar a solicitação.';
      if (status >= 500) {
        console.error('[DestravaFIT API Error]', err);
      }
      sendJson(res, status, { error: message });
    }
  }

  return {
    db,
    middleware,
    close: () => db.close(),
  };
}
