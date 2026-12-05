import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  ACCESS_TOKEN_TTL_MS,
  PASSWORD_RESET_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
  generateOpaqueToken,
  hashPassword,
  loadOrCreateServerSecret,
  normalizeEmail,
  sha256Hex,
  verifyPassword,
  verifySignedTokenFormat,
} from './security.mjs';

export const DEFAULT_PREFERENCES = {
  theme: 'light',
  restTimerSound: true,
  safetyNoticeAccepted: false,
};

function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export class DestravaDatabase {
  constructor(dbPath = path.join(process.cwd(), 'data', 'destravafit.db')) {
    this.dbPath = dbPath;
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    const secretFile =
      dbPath === ':memory:'
        ? ':memory:'
        : path.join(path.dirname(dbPath), '.auth-secret');
    this.secret = loadOrCreateServerSecret(secretFile);

    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA foreign_keys = ON;');
    if (dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.initSchema();
  }

  close() {
    this.db.close();
  }

  initSchema() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL,
        terms_accepted_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        access_token_hash TEXT NOT NULL UNIQUE,
        refresh_token_hash TEXT NOT NULL UNIQUE,
        expires_at INTEGER NOT NULL,
        refresh_expires_at INTEGER NOT NULL,
        revoked_at INTEGER,
        user_agent TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

      CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token_hash TEXT NOT NULL UNIQUE,
        expires_at INTEGER NOT NULL,
        used_at INTEGER,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_reset_tokens_user ON password_reset_tokens(user_id);

      CREATE TABLE IF NOT EXISTS user_profiles (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        fitness_goal TEXT NOT NULL DEFAULT 'hipertrofia',
        experience_level TEXT NOT NULL DEFAULT 'iniciante',
        priority_muscles_json TEXT NOT NULL DEFAULT '[]',
        preferences_json TEXT NOT NULL DEFAULT '{"theme":"light","restTimerSound":true,"safetyNoticeAccepted":false}',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_plans (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        plan_id TEXT NOT NULL,
        plan_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_plan_history (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        plan_id TEXT NOT NULL,
        change_type TEXT NOT NULL,
        summary TEXT NOT NULL,
        snapshot_json TEXT,
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_plan_history_user ON user_plan_history(user_id, created_at DESC);

      CREATE TABLE IF NOT EXISTS user_workouts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        target_level TEXT NOT NULL DEFAULT 'iniciante',
        from_plan_id TEXT,
        workout_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_workouts_user ON user_workouts(user_id, updated_at DESC);

      CREATE TABLE IF NOT EXISTS user_active_sessions (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        session_json TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_workout_history (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        workout_id TEXT NOT NULL,
        workout_name TEXT NOT NULL,
        completed_at TEXT NOT NULL,
        duration_minutes INTEGER NOT NULL,
        completed_count INTEGER NOT NULL,
        total_count INTEGER NOT NULL,
        exercises_performed_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_workout_history_user ON user_workout_history(user_id, completed_at DESC);

      CREATE TABLE IF NOT EXISTS user_favorites (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        exercise_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, exercise_id)
      );

      CREATE TABLE IF NOT EXISTS user_exercise_weights (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        exercise_id TEXT NOT NULL,
        weight_label TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (user_id, exercise_id)
      );

      CREATE TABLE IF NOT EXISTS user_activity_log (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        action TEXT NOT NULL,
        summary TEXT NOT NULL,
        metadata_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_activity_user ON user_activity_log(user_id, created_at DESC);
    `);
  }

  // ============================================================================
  // AUTENTICAÇÃO E SESSÕES
  // ============================================================================

  createUser({ fullName, email, password }) {
    const cleanEmail = normalizeEmail(email);
    const cleanName = String(fullName).trim();
    const existing = this.db
      .prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE')
      .get(cleanEmail);
    if (existing) {
      return { error: 'EMAIL_EXISTS' };
    }

    const now = new Date().toISOString();
    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);

    this.db
      .prepare(
        `INSERT INTO users (id, email, password_hash, full_name, terms_accepted_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(userId, cleanEmail, passwordHash, cleanName, now, now, now);

    this.db
      .prepare(
        `INSERT INTO user_profiles (
           user_id, full_name, email, fitness_goal, experience_level,
           priority_muscles_json, preferences_json, created_at, updated_at
         ) VALUES (?, ?, ?, 'hipertrofia', 'iniciante', '[]', ?, ?, ?)`,
      )
      .run(userId, cleanName, cleanEmail, JSON.stringify(DEFAULT_PREFERENCES), now, now);

    this.logActivity(userId, 'account_created', 'Conta criada no DestravaFIT');

    return {
      user: {
        id: userId,
        email: cleanEmail,
        fullName: cleanName,
        createdAt: now,
      },
    };
  }

  authenticateUser(email, password) {
    const cleanEmail = normalizeEmail(email);
    const row = this.db
      .prepare('SELECT id, email, password_hash, full_name, created_at FROM users WHERE email = ? COLLATE NOCASE')
      .get(cleanEmail);
    if (!row) return null;
    if (!verifyPassword(password, row.password_hash)) return null;
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      createdAt: row.created_at,
    };
  }

  createSession(userId, userAgent = '') {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const sessionId = crypto.randomUUID();
    const accessToken = generateOpaqueToken(this.secret);
    const refreshToken = generateOpaqueToken(this.secret);

    this.db
      .prepare(
        `INSERT INTO sessions (
           id, user_id, access_token_hash, refresh_token_hash,
           expires_at, refresh_expires_at, revoked_at, user_agent, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
      )
      .run(
        sessionId,
        userId,
        sha256Hex(accessToken),
        sha256Hex(refreshToken),
        nowMs + ACCESS_TOKEN_TTL_MS,
        nowMs + REFRESH_TOKEN_TTL_MS,
        String(userAgent).slice(0, 240),
        nowIso,
      );

    return {
      sessionId,
      accessToken,
      refreshToken,
      expiresAt: nowMs + ACCESS_TOKEN_TTL_MS,
    };
  }

  verifyAccessToken(accessToken) {
    if (!verifySignedTokenFormat(accessToken, this.secret)) return null;
    const hash = sha256Hex(accessToken);
    const nowMs = Date.now();
    const row = this.db
      .prepare(
        `SELECT s.id AS session_id, s.user_id, s.expires_at, s.revoked_at,
                u.email, u.full_name, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.access_token_hash = ?`,
      )
      .get(hash);

    if (!row || row.revoked_at !== null || row.expires_at <= nowMs) {
      return null;
    }

    return {
      sessionId: row.session_id,
      user: {
        id: row.user_id,
        email: row.email,
        fullName: row.full_name,
        createdAt: row.created_at,
      },
    };
  }

  rotateSessionByRefreshToken(refreshToken, userAgent = '') {
    if (!verifySignedTokenFormat(refreshToken, this.secret)) return null;
    const hash = sha256Hex(refreshToken);
    const nowMs = Date.now();
    const row = this.db
      .prepare(
        `SELECT s.id AS session_id, s.user_id, s.refresh_expires_at, s.revoked_at,
                u.email, u.full_name, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.refresh_token_hash = ?`,
      )
      .get(hash);

    if (!row || row.revoked_at !== null || row.refresh_expires_at <= nowMs) {
      return null;
    }

    const newAccessToken = generateOpaqueToken(this.secret);
    const newRefreshToken = generateOpaqueToken(this.secret);
    const nextExpires = nowMs + ACCESS_TOKEN_TTL_MS;
    const nextRefreshExpires = nowMs + REFRESH_TOKEN_TTL_MS;

    this.db
      .prepare(
        `UPDATE sessions
         SET access_token_hash = ?, refresh_token_hash = ?, expires_at = ?,
             refresh_expires_at = ?, user_agent = ?
         WHERE id = ?`,
      )
      .run(
        sha256Hex(newAccessToken),
        sha256Hex(newRefreshToken),
        nextExpires,
        nextRefreshExpires,
        String(userAgent).slice(0, 240),
        row.session_id,
      );

    return {
      sessionId: row.session_id,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      expiresAt: nextExpires,
      user: {
        id: row.user_id,
        email: row.email,
        fullName: row.full_name,
        createdAt: row.created_at,
      },
    };
  }

  revokeSessionByTokens(accessToken, refreshToken) {
    const nowMs = Date.now();
    if (accessToken) {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE access_token_hash = ? AND revoked_at IS NULL')
        .run(nowMs, sha256Hex(accessToken));
    }
    if (refreshToken) {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE refresh_token_hash = ? AND revoked_at IS NULL')
        .run(nowMs, sha256Hex(refreshToken));
    }
  }

  revokeAllUserSessions(userId, exceptSessionId = null) {
    const nowMs = Date.now();
    if (exceptSessionId) {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND id != ? AND revoked_at IS NULL')
        .run(nowMs, userId, exceptSessionId);
    } else {
      this.db
        .prepare('UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL')
        .run(nowMs, userId);
    }
  }

  createPasswordResetToken(email) {
    const cleanEmail = normalizeEmail(email);
    const user = this.db
      .prepare('SELECT id, email, full_name FROM users WHERE email = ? COLLATE NOCASE')
      .get(cleanEmail);
    if (!user) return null;

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const rawToken = crypto.randomBytes(24).toString('base64url');
    const id = crypto.randomUUID();

    // Invalida tokens anteriores não usados desse usuário
    this.db
      .prepare('UPDATE password_reset_tokens SET used_at = ? WHERE user_id = ? AND used_at IS NULL')
      .run(nowMs, user.id);

    this.db
      .prepare(
        `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at, used_at, created_at)
         VALUES (?, ?, ?, ?, NULL, ?)`,
      )
      .run(id, user.id, sha256Hex(rawToken), nowMs + PASSWORD_RESET_TTL_MS, nowIso);

    this.logActivity(user.id, 'password_reset_requested', 'Solicitação de recuperação de senha');
    return { userId: user.id, email: user.email, token: rawToken };
  }

  resetPasswordWithToken(rawToken, newPassword) {
    const nowMs = Date.now();
    const row = this.db
      .prepare(
        `SELECT id, user_id, expires_at, used_at
         FROM password_reset_tokens
         WHERE token_hash = ?`,
      )
      .get(sha256Hex(String(rawToken ?? '').trim()));

    if (!row || row.used_at !== null || row.expires_at <= nowMs) {
      return { ok: false, error: 'Token de recuperação inválido ou expirado.' };
    }

    const nowIso = new Date(nowMs).toISOString();
    const newHash = hashPassword(newPassword);

    this.db
      .prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .run(newHash, nowIso, row.user_id);

    this.db
      .prepare('UPDATE password_reset_tokens SET used_at = ? WHERE id = ?')
      .run(nowMs, row.id);

    // Revoga todas as sessões ativas para máxima segurança
    this.revokeAllUserSessions(row.user_id);
    this.logActivity(row.user_id, 'password_reset_completed', 'Senha redefinida com sucesso');

    return { ok: true, userId: row.user_id };
  }

  changePassword(userId, currentPassword, newPassword, currentSessionId) {
    const user = this.db
      .prepare('SELECT id, password_hash FROM users WHERE id = ?')
      .get(userId);
    if (!user) return { ok: false, error: 'Usuário não encontrado.' };
    if (!verifyPassword(currentPassword, user.password_hash)) {
      return { ok: false, error: 'A senha atual informada está incorreta.' };
    }
    const nowIso = new Date().toISOString();
    this.db
      .prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .run(hashPassword(newPassword), nowIso, userId);

    this.revokeAllUserSessions(userId, currentSessionId);
    this.logActivity(userId, 'password_changed', 'Senha alterada nas configurações da conta');
    return { ok: true };
  }

  // ============================================================================
  // PERFIL E DADOS ESTRITAMENTE ISOLADOS POR user_id
  // ============================================================================

  getUserProfile(userId) {
    const row = this.db
      .prepare(
        `SELECT user_id, full_name, email, fitness_goal, experience_level,
                priority_muscles_json, preferences_json, created_at, updated_at
         FROM user_profiles
         WHERE user_id = ?`,
      )
      .get(userId);
    if (!row) return null;
    return {
      userId: row.user_id,
      fullName: row.full_name,
      email: row.email,
      fitnessGoal: row.fitness_goal,
      experienceLevel: row.experience_level,
      priorityMuscles: safeJsonParse(row.priority_muscles_json, []),
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...safeJsonParse(row.preferences_json, DEFAULT_PREFERENCES),
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  updateUserProfile(userId, patch) {
    const current = this.getUserProfile(userId);
    if (!current) return null;

    const now = new Date().toISOString();
    const nextName =
      typeof patch.fullName === 'string' && patch.fullName.trim().length >= 2
        ? patch.fullName.trim().slice(0, 120)
        : current.fullName;
    const nextGoal =
      typeof patch.fitnessGoal === 'string' && patch.fitnessGoal.trim()
        ? patch.fitnessGoal.trim().slice(0, 64)
        : current.fitnessGoal;
    const nextLevel = ['iniciante', 'intermediario', 'avancado'].includes(patch.experienceLevel)
      ? patch.experienceLevel
      : current.experienceLevel;
    const nextPriorities = Array.isArray(patch.priorityMuscles)
      ? patch.priorityMuscles.filter((m) => typeof m === 'string').slice(0, 18)
      : current.priorityMuscles;
    const rawPrefs =
      patch.preferences && typeof patch.preferences === 'object' ? patch.preferences : {};
    const nextPrefs = {
      theme:
        rawPrefs.theme === 'light' || rawPrefs.theme === 'dark'
          ? rawPrefs.theme
          : current.preferences.theme,
      restTimerSound:
        typeof rawPrefs.restTimerSound === 'boolean'
          ? rawPrefs.restTimerSound
          : current.preferences.restTimerSound,
      safetyNoticeAccepted:
        typeof rawPrefs.safetyNoticeAccepted === 'boolean'
          ? rawPrefs.safetyNoticeAccepted
          : current.preferences.safetyNoticeAccepted,
    };

    this.db
      .prepare(
        `UPDATE user_profiles
         SET full_name = ?, fitness_goal = ?, experience_level = ?,
             priority_muscles_json = ?, preferences_json = ?, updated_at = ?
         WHERE user_id = ?`,
      )
      .run(
        nextName,
        nextGoal,
        nextLevel,
        JSON.stringify(nextPriorities),
        JSON.stringify(nextPrefs),
        now,
        userId,
      );

    if (nextName !== current.fullName) {
      this.db
        .prepare('UPDATE users SET full_name = ?, updated_at = ? WHERE id = ?')
        .run(nextName, now, userId);
    }

    this.logActivity(userId, 'profile_updated', 'Perfil e preferências atualizados');
    return this.getUserProfile(userId);
  }

  getBootstrapSnapshot(userId) {
    const profile = this.getUserProfile(userId);
    const workoutRows = this.db
      .prepare('SELECT workout_json FROM user_workouts WHERE user_id = ? ORDER BY updated_at DESC')
      .all(userId);
    const userWorkouts = workoutRows
      .map((r) => safeJsonParse(r.workout_json, null))
      .filter(Boolean);

    const planRow = this.db
      .prepare('SELECT plan_json FROM user_plans WHERE user_id = ?')
      .get(userId);
    const savedPlan = planRow ? safeJsonParse(planRow.plan_json, null) : null;

    const planHistoryRows = this.db
      .prepare(
        `SELECT id, plan_id, change_type, summary, created_at
         FROM user_plan_history
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 30`,
      )
      .all(userId);
    const planHistory = planHistoryRows.map((r) => ({
      id: r.id,
      planId: r.plan_id,
      changeType: r.change_type,
      summary: r.summary,
      createdAt: r.created_at,
    }));

    const activeRow = this.db
      .prepare('SELECT session_json FROM user_active_sessions WHERE user_id = ?')
      .get(userId);
    const activeSession = activeRow ? safeJsonParse(activeRow.session_json, null) : null;

    const favRows = this.db
      .prepare('SELECT exercise_id FROM user_favorites WHERE user_id = ? ORDER BY created_at ASC')
      .all(userId);
    const favoriteExerciseIds = favRows.map((r) => r.exercise_id);

    const weightRows = this.db
      .prepare('SELECT exercise_id, weight_label FROM user_exercise_weights WHERE user_id = ?')
      .all(userId);
    const exerciseWeights = {};
    for (const r of weightRows) {
      exerciseWeights[r.exercise_id] = r.weight_label;
    }

    const histRows = this.db
      .prepare(
        `SELECT id, workout_id, workout_name, completed_at, duration_minutes,
                completed_count, total_count, exercises_performed_json
         FROM user_workout_history
         WHERE user_id = ?
         ORDER BY completed_at DESC
         LIMIT 60`,
      )
      .all(userId);
    const workoutHistory = histRows.map((r) => ({
      id: r.id,
      workoutId: r.workout_id,
      workoutName: r.workout_name,
      completedAt: r.completed_at,
      durationMinutes: r.duration_minutes,
      completedCount: r.completed_count,
      totalCount: r.total_count,
      exercisesPerformed: safeJsonParse(r.exercises_performed_json, []),
    }));

    const activityRows = this.db
      .prepare(
        `SELECT id, action, summary, created_at
         FROM user_activity_log
         WHERE user_id = ?
         ORDER BY created_at DESC
         LIMIT 30`,
      )
      .all(userId);
    const activityLog = activityRows.map((r) => ({
      id: r.id,
      action: r.action,
      summary: r.summary,
      createdAt: r.created_at,
    }));

    return {
      profile,
      userWorkouts,
      savedPlan,
      planHistory,
      activeSession,
      favoriteExerciseIds,
      exerciseWeights,
      workoutHistory,
      activityLog,
    };
  }

  getWorkoutForUser(userId, workoutId) {
    const row = this.db
      .prepare('SELECT user_id, workout_json FROM user_workouts WHERE id = ?')
      .get(workoutId);
    if (!row) return { status: 404, workout: null };
    if (row.user_id !== userId) return { status: 403, workout: null };
    return { status: 200, workout: safeJsonParse(row.workout_json, null) };
  }

  upsertWorkoutForUser(userId, workout) {
    const existing = this.db
      .prepare('SELECT user_id FROM user_workouts WHERE id = ?')
      .get(workout.id);
    if (existing && existing.user_id !== userId) {
      return { ok: false, status: 403, error: 'Acesso negado: esta ficha pertence a outra conta.' };
    }

    const now = new Date().toISOString();
    const cleanWorkout = {
      ...workout,
      isTemplate: false,
      updatedAt: workout.updatedAt || now,
      createdAt: workout.createdAt || now,
    };

    this.db
      .prepare(
        `INSERT INTO user_workouts (
           id, user_id, name, description, target_level, from_plan_id, workout_json, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           name = excluded.name,
           description = excluded.description,
           target_level = excluded.target_level,
           from_plan_id = excluded.from_plan_id,
           workout_json = excluded.workout_json,
           updated_at = excluded.updated_at
         WHERE user_workouts.user_id = ?`,
      )
      .run(
        cleanWorkout.id,
        userId,
        cleanWorkout.name,
        cleanWorkout.description ?? '',
        cleanWorkout.targetLevel ?? 'iniciante',
        cleanWorkout.fromPlanId ?? null,
        JSON.stringify(cleanWorkout),
        cleanWorkout.createdAt,
        cleanWorkout.updatedAt,
        userId,
      );

    return { ok: true, status: 200, workout: cleanWorkout };
  }

  replaceAllWorkoutsForUser(userId, workouts) {
    // Impede qualquer tentativa de sobrescrever ID pertencente a outro usuário
    for (const wk of workouts) {
      const existing = this.db
        .prepare('SELECT user_id FROM user_workouts WHERE id = ?')
        .get(wk.id);
      if (existing && existing.user_id !== userId) {
        return {
          ok: false,
          status: 403,
          error: 'Acesso negado: um ou mais IDs de ficha pertencem a outra conta.',
        };
      }
    }

    const keepIds = new Set(workouts.map((w) => w.id));
    const currentRows = this.db
      .prepare('SELECT id FROM user_workouts WHERE user_id = ?')
      .all(userId);
    for (const r of currentRows) {
      if (!keepIds.has(r.id)) {
        this.db
          .prepare('DELETE FROM user_workouts WHERE id = ? AND user_id = ?')
          .run(r.id, userId);
      }
    }

    for (const wk of workouts) {
      this.upsertWorkoutForUser(userId, wk);
    }
    return { ok: true, status: 200 };
  }

  deleteWorkoutForUser(userId, workoutId) {
    const existing = this.db
      .prepare('SELECT user_id FROM user_workouts WHERE id = ?')
      .get(workoutId);
    if (!existing) return { ok: false, status: 404, error: 'Ficha não encontrada.' };
    if (existing.user_id !== userId) {
      return { ok: false, status: 403, error: 'Acesso negado: esta ficha pertence a outra conta.' };
    }
    this.db
      .prepare('DELETE FROM user_workouts WHERE id = ? AND user_id = ?')
      .run(workoutId, userId);
    this.logActivity(userId, 'workout_deleted', 'Ficha personalizada removida');
    return { ok: true, status: 200 };
  }

  savePlanForUser(userId, plan, changeType = 'created', summary = '') {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO user_plans (user_id, plan_id, plan_json, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           plan_id = excluded.plan_id,
           plan_json = excluded.plan_json,
           updated_at = excluded.updated_at`,
      )
      .run(userId, plan.id, JSON.stringify(plan), now);

    const historyEntry = {
      id: crypto.randomUUID(),
      planId: plan.id,
      changeType,
      summary: summary || `${plan.title || plan.name || 'Plano personalizado'} (${plan.profile?.daysPerWeek ?? plan.workouts?.length ?? 3}x/semana)`,
      createdAt: now,
    };

    if (changeType !== 'progress_only') {
      this.db
        .prepare(
          `INSERT INTO user_plan_history (id, user_id, plan_id, change_type, summary, snapshot_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          historyEntry.id,
          userId,
          historyEntry.planId,
          historyEntry.changeType,
          historyEntry.summary,
          JSON.stringify({
            title: plan.title || plan.name,
            summary: plan.summary,
            daysPerWeek: plan.profile?.daysPerWeek,
            goal: plan.profile?.goal,
          }),
          now,
        );
      this.logActivity(userId, `plan_${changeType}`, historyEntry.summary);
    }

    // Sincroniza objetivo, nível e prioridades musculares do plano ao perfil do usuário
    if (plan.profile && changeType === 'created') {
      this.updateUserProfile(userId, {
        fitnessGoal: plan.profile.goal,
        experienceLevel: plan.profile.level,
        priorityMuscles: plan.profile.priorityMuscles ?? [],
      });
    }

    return historyEntry;
  }

  clearPlanForUser(userId) {
    const existing = this.db
      .prepare('SELECT plan_id FROM user_plans WHERE user_id = ?')
      .get(userId);
    this.db.prepare('DELETE FROM user_plans WHERE user_id = ?').run(userId);
    if (existing) {
      const now = new Date().toISOString();
      this.db
        .prepare(
          `INSERT INTO user_plan_history (id, user_id, plan_id, change_type, summary, snapshot_json, created_at)
           VALUES (?, ?, ?, 'cleared', 'Plano personalizado removido', NULL, ?)`,
        )
        .run(crypto.randomUUID(), userId, existing.plan_id, now);
      this.logActivity(userId, 'plan_cleared', 'Plano personalizado removido');
    }
  }

  saveActiveSession(userId, session) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO user_active_sessions (user_id, session_json, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           session_json = excluded.session_json,
           updated_at = excluded.updated_at`,
      )
      .run(userId, JSON.stringify(session), now);
  }

  clearActiveSession(userId) {
    this.db.prepare('DELETE FROM user_active_sessions WHERE user_id = ?').run(userId);
  }

  addWorkoutHistory(userId, record) {
    const existing = this.db
      .prepare('SELECT user_id FROM user_workout_history WHERE id = ?')
      .get(record.id);
    if (existing && existing.user_id !== userId) {
      return { ok: false, status: 403, error: 'Registro de histórico pertence a outra conta.' };
    }
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT OR REPLACE INTO user_workout_history (
           id, user_id, workout_id, workout_name, completed_at,
           duration_minutes, completed_count, total_count, exercises_performed_json, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        record.id,
        userId,
        record.workoutId,
        record.workoutName,
        record.completedAt || now,
        Math.max(1, Number(record.durationMinutes) || 1),
        Math.max(0, Number(record.completedCount) || 0),
        Math.max(0, Number(record.totalCount) || 0),
        JSON.stringify(Array.isArray(record.exercisesPerformed) ? record.exercisesPerformed : []),
        now,
      );
    this.logActivity(userId, 'workout_completed', `Treino concluído: ${record.workoutName}`);
    return { ok: true, status: 200 };
  }

  setFavorite(userId, exerciseId, isFavorite) {
    if (isFavorite) {
      this.db
        .prepare(
          `INSERT OR IGNORE INTO user_favorites (user_id, exercise_id, created_at)
           VALUES (?, ?, ?)`,
        )
        .run(userId, exerciseId, new Date().toISOString());
    } else {
      this.db
        .prepare('DELETE FROM user_favorites WHERE user_id = ? AND exercise_id = ?')
        .run(userId, exerciseId);
    }
  }

  setExerciseWeight(userId, exerciseId, weightLabel) {
    const clean = String(weightLabel ?? '').trim().slice(0, 24);
    if (!clean) {
      this.db
        .prepare('DELETE FROM user_exercise_weights WHERE user_id = ? AND exercise_id = ?')
        .run(userId, exerciseId);
      return;
    }
    this.db
      .prepare(
        `INSERT INTO user_exercise_weights (user_id, exercise_id, weight_label, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, exercise_id) DO UPDATE SET
           weight_label = excluded.weight_label,
           updated_at = excluded.updated_at`,
      )
      .run(userId, exerciseId, clean, new Date().toISOString());
  }

  /**
   * Importação segura e idempotente de dados locais legados (sem proprietário prévio)
   * explicitamente autorizada pelo usuário autenticado. Evita duplicação gerando IDs
   * determinísticos/isolados caso haja colisão entre contas.
   */
  migrateLegacyDataForUser(userId, payload) {
    let importedWorkouts = 0;
    let importedHistory = 0;
    let importedFavorites = 0;
    let importedWeights = 0;
    let importedPlan = false;

    const currentSnapshot = this.getBootstrapSnapshot(userId);
    const existingWorkoutSignatures = new Set(
      currentSnapshot.userWorkouts.map((w) => `${w.name}::${w.items.length}`),
    );
    const existingHistorySignatures = new Set(
      currentSnapshot.workoutHistory.map((h) => `${h.workoutName}::${h.completedAt}`),
    );

    if (Array.isArray(payload.userWorkouts)) {
      for (const wk of payload.userWorkouts) {
        if (!wk || typeof wk !== 'object' || typeof wk.name !== 'string') continue;
        const sig = `${wk.name}::${Array.isArray(wk.items) ? wk.items.length : 0}`;
        if (existingWorkoutSignatures.has(sig)) continue;
        // Garante ID próprio para esta conta sem jamais colidir com outra conta
        const ownerSafeId = `wk-${userId.slice(0, 8)}-${crypto.randomUUID().slice(0, 8)}`;
        this.upsertWorkoutForUser(userId, { ...wk, id: ownerSafeId, isTemplate: false });
        existingWorkoutSignatures.add(sig);
        importedWorkouts++;
      }
    }

    if (payload.savedPlan && !currentSnapshot.savedPlan && typeof payload.savedPlan === 'object') {
      const remappedPlan = {
        ...payload.savedPlan,
        id: `plan-${userId.slice(0, 8)}-${crypto.randomUUID().slice(0, 8)}`,
        workouts: Array.isArray(payload.savedPlan.workouts)
          ? payload.savedPlan.workouts.map((w) => ({
              ...w,
              id: `wk-${userId.slice(0, 8)}-${crypto.randomUUID().slice(0, 8)}`,
              isTemplate: false,
            }))
          : [],
      };
      this.savePlanForUser(userId, remappedPlan, 'imported', 'Plano migrado dos dados locais anteriores');
      for (const pw of remappedPlan.workouts) {
        this.upsertWorkoutForUser(userId, pw);
      }
      importedPlan = true;
    }

    if (Array.isArray(payload.favoriteExerciseIds)) {
      const existingFavs = new Set(currentSnapshot.favoriteExerciseIds);
      for (const exId of payload.favoriteExerciseIds) {
        if (typeof exId === 'string' && !existingFavs.has(exId)) {
          this.setFavorite(userId, exId, true);
          existingFavs.add(exId);
          importedFavorites++;
        }
      }
    }

    if (payload.exerciseWeights && typeof payload.exerciseWeights === 'object') {
      for (const [exId, weight] of Object.entries(payload.exerciseWeights)) {
        if (typeof weight === 'string' && weight.trim() && !currentSnapshot.exerciseWeights[exId]) {
          this.setExerciseWeight(userId, exId, weight);
          importedWeights++;
        }
      }
    }

    if (Array.isArray(payload.workoutHistory)) {
      for (const rec of payload.workoutHistory) {
        if (!rec || typeof rec !== 'object' || typeof rec.workoutName !== 'string') continue;
        const sig = `${rec.workoutName}::${rec.completedAt}`;
        if (existingHistorySignatures.has(sig)) continue;
        this.addWorkoutHistory(userId, {
          ...rec,
          id: `hist-${userId.slice(0, 8)}-${crypto.randomUUID().slice(0, 8)}`,
        });
        existingHistorySignatures.add(sig);
        importedHistory++;
      }
    }

    this.logActivity(
      userId,
      'legacy_data_migrated',
      `Migração local: ${importedWorkouts} ficha(s), ${importedHistory} histórico(s), ${importedFavorites} favorito(s)`,
    );

    return {
      importedWorkouts,
      importedHistory,
      importedFavorites,
      importedWeights,
      importedPlan,
      snapshot: this.getBootstrapSnapshot(userId),
    };
  }

  logActivity(userId, action, summary, metadata = {}) {
    try {
      this.db
        .prepare(
          `INSERT INTO user_activity_log (id, user_id, action, summary, metadata_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(
          crypto.randomUUID(),
          userId,
          String(action).slice(0, 64),
          String(summary).slice(0, 240),
          JSON.stringify(metadata),
          new Date().toISOString(),
        );
    } catch {
      // Log de atividade nunca bloqueia operação principal
    }
  }
}
