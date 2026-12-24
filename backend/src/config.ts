import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const isProd = process.env.NODE_ENV === 'production';

function resolveSessionSecret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 32 && !configured.includes('replace-with')) {
    return configured;
  }
  if (isProd) {
    throw new Error('SESSION_SECRET must be set to a 32+ character secret in production.');
  }
  // Ephemeral strong CSPRNG secret for local dev when .env is absent
  return crypto.randomBytes(32).toString('hex');
}

export const config = {
  port: Number(process.env.PORT) || 4000,
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  sessionSecret: resolveSessionSecret(),
  geminiApiKey: (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim(),
  dbPath: process.env.DB_PATH || path.resolve(__dirname, '../data/voya3d.db'),
  sessionTtlMs: 1000 * 60 * 60 * 24 * 7, // 7 days
};
