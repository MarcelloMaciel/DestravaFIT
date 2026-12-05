import type { IncomingMessage, ServerResponse } from 'node:http';

export interface DestravaApiOptions {
  dbPath?: string;
  exposeDevResetToken?: boolean;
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
