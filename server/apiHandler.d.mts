import type { IncomingMessage, ServerResponse } from 'node:http';

export interface DestravaApiOptions {
  dbPath?: string;
  exposeDevResetToken?: boolean;
  rateLimit?: boolean;
  loginMaxAttempts?: number;
  registerMaxAttempts?: number;
  resetMaxAttempts?: number;
  rateWindowMs?: number;
  corsAllowedOrigins?: string;
}

export interface DestravaApiInstance {
  db: unknown;
  middleware: (
    req: IncomingMessage,
    res: ServerResponse,
    next?: (err?: unknown) => void,
  ) => Promise<void>;
  close: () => void;
}

export function createDestravaApi(options?: DestravaApiOptions): DestravaApiInstance;
