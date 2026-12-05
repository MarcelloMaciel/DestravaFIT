import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const ACCESS_TOKEN_TTL_MS = 1000 * 60 * 60 * 2; // 2 horas
export const REFRESH_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 dias
export const PASSWORD_RESET_TTL_MS = 1000 * 60 * 30; // 30 minutos

export const COOKIE_ACCESS = 'df_access_token';
export const COOKIE_REFRESH = 'df_refresh_token';

const SCRYPT_KEYLEN = 64;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function isValidEmail(email) {
  const clean = normalizeEmail(email);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) && clean.length <= 254;
}

export function validateStrongPassword(password) {
  const value = String(password ?? '');
  if (value.length < 8) {
    return 'A senha deve ter no mínimo 8 caracteres.';
  }
  if (value.length > 128) {
    return 'A senha excede o limite de 128 caracteres.';
  }
  if (!/[A-Z]/.test(value)) {
    return 'A senha deve conter pelo menos uma letra maiúscula.';
  }
  if (!/[a-z]/.test(value)) {
    return 'A senha deve conter pelo menos uma letra minúscula.';
  }
  if (!/[0-9]/.test(value)) {
    return 'A senha deve conter pelo menos um número.';
  }
  return null;
}

/**
 * Gera hash criptográfico seguro de senha com salt aleatório de 16 bytes (scrypt).
 * A senha nunca é armazenada nem registrada em texto puro.
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto
    .scryptSync(String(password), salt, SCRYPT_KEYLEN, SCRYPT_PARAMS)
    .toString('hex');
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt}$${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('scrypt$')) {
    return false;
  }
  const parts = storedHash.split('$');
  if (parts.length !== 6) return false;
  const [, nStr, rStr, pStr, salt, expectedHex] = parts;
  const N = Number(nStr);
  const r = Number(rStr);
  const p = Number(pStr);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p) || !salt || !expectedHex) {
    return false;
  }
  try {
    const derivedBuf = crypto.scryptSync(String(password), salt, SCRYPT_KEYLEN, { N, r, p });
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (derivedBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, expectedBuf);
  } catch {
    return false;
  }
}

/**
 * Obtém ou inicializa segredo HMAC privado do servidor (nunca exposto ao frontend).
 */
export function loadOrCreateServerSecret(secretFilePath) {
  const envSecret = process.env.AUTH_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 32) {
    return envSecret;
  }

  if (secretFilePath && secretFilePath !== ':memory:') {
    try {
      if (fs.existsSync(secretFilePath)) {
        const existing = fs.readFileSync(secretFilePath, 'utf8').trim();
        if (existing.length >= 32) return existing;
      }
      fs.mkdirSync(path.dirname(secretFilePath), { recursive: true });
      const generated = crypto.randomBytes(48).toString('hex');
      fs.writeFileSync(secretFilePath, generated, { encoding: 'utf8', mode: 0o600 });
      return generated;
    } catch {
      // Fallback para memória se o filesystem for somente leitura
    }
  }

  return crypto.randomBytes(48).toString('hex');
}

export function generateOpaqueToken(secret) {
  const raw = crypto.randomBytes(32).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(raw).digest('base64url');
  return `${raw}.${sig}`;
}

export function verifySignedTokenFormat(token, secret) {
  if (typeof token !== 'string') return false;
  const idx = token.indexOf('.');
  if (idx <= 10 || idx === token.length - 1) return false;
  const raw = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value)).digest('hex');
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export function buildSessionCookies(accessToken, refreshToken, isSecure = false) {
  const baseFlags = `Path=/; HttpOnly; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  const accessMaxAge = Math.floor(ACCESS_TOKEN_TTL_MS / 1000);
  const refreshMaxAge = Math.floor(REFRESH_TOKEN_TTL_MS / 1000);
  return [
    `${COOKIE_ACCESS}=${encodeURIComponent(accessToken)}; Max-Age=${accessMaxAge}; ${baseFlags}`,
    `${COOKIE_REFRESH}=${encodeURIComponent(refreshToken)}; Max-Age=${refreshMaxAge}; ${baseFlags}`,
  ];
}

export function buildClearSessionCookies(isSecure = false) {
  const baseFlags = `Path=/; HttpOnly; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  return [
    `${COOKIE_ACCESS}=; Max-Age=0; ${baseFlags}`,
    `${COOKIE_REFRESH}=; Max-Age=0; ${baseFlags}`,
  ];
}
