const crypto = require('node:crypto');

const COOKIE_NAME = 'tp_session';
let ephemeralFallbackSecret = null;

function getMasterSecretBytes() {
  const envKey = String(process.env.DATA_ENCRYPTION_KEY || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(envKey)) {
    return Buffer.from(envKey, 'hex');
  }
  if (envKey) {
    return crypto.createHash('sha256').update(envKey, 'utf8').digest();
  }
  if (!ephemeralFallbackSecret) {
    ephemeralFallbackSecret = crypto.randomBytes(32);
  }
  return ephemeralFallbackSecret;
}

function getSessionSecretBytes() {
  const envSec = String(process.env.SESSION_SECRET || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(envSec)) {
    return Buffer.from(envSec, 'hex');
  }
  if (envSec) {
    return crypto.createHash('sha256').update(envSec, 'utf8').digest();
  }
  return getMasterSecretBytes();
}

/**
 * Encrypts sensitive PII strings (mobile number, email) using authenticated AES-256-GCM
 * so plaintext contact details are never written directly into MongoDB.
 */
function encryptField(plaintext) {
  const text = String(plaintext || '').trim();
  if (!text) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getMasterSecretBytes(), iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

/**
 * Decrypts AES-256-GCM encrypted fields when rendering to the verified session owner.
 */
function decryptField(payload) {
  const raw = String(payload || '').trim();
  if (!raw || !raw.startsWith('v1:')) return '';
  const parts = raw.split(':');
  if (parts.length !== 4) return '';
  try {
    const iv = Buffer.from(parts[1], 'hex');
    const tag = Buffer.from(parts[2], 'hex');
    const ciphertext = Buffer.from(parts[3], 'hex');
    const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterSecretBytes(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  } catch {
    return '';
  }
}

/**
 * Normalizes a mobile number to canonical digits for consistent HMAC lookup.
 */
function normalizeMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length < 10) return '';
  // Normalize 10-digit local or +91/0 prefixed Indian numbers consistently
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(-10);
}

/**
 * Keyed HMAC-SHA256 blind index for matching returning users without exposing plaintext PII.
 */
function blindHash(normalizedValue) {
  const clean = String(normalizedValue || '').trim();
  if (!clean) return '';
  return crypto.createHmac('sha256', getMasterSecretBytes()).update(clean, 'utf8').digest('hex');
}

function maskMobile(raw) {
  const clean = String(raw || '').trim();
  const digits = clean.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  const last4 = digits.slice(-4);
  const prefix = digits.length > 10 ? `+${digits.slice(0, digits.length - 10)} ` : '+91 ';
  return `${prefix}••••••${last4}`;
}

function maskEmail(raw) {
  const clean = String(raw || '').trim();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 1) return clean ? `•••@${clean.split('@')[1] || 'mail'}` : '';
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx + 1);
  return `${local.slice(0, 2)}•••@${domain}`;
}

function signSessionToken(payloadObj, ttlSeconds = 60 * 60 * 24 * 7) {
  const body = {
    ...payloadObj,
    exp: Date.now() + ttlSeconds * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecretBytes()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

function verifySessionCookie(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', getSessionSecretBytes()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function buildSessionCookieHeader(token, maxAgeSeconds = 60 * 60 * 24 * 7) {
  return `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

function buildClearSessionCookieHeader() {
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`;
}

module.exports = {
  encryptField,
  decryptField,
  normalizeMobile,
  blindHash,
  maskMobile,
  maskEmail,
  signSessionToken,
  verifySessionCookie,
  buildSessionCookieHeader,
  buildClearSessionCookieHeader,
};
