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
  if (digits.length < 10 || digits.length > 15) return '';
  // Normalize 10-digit local or +91/0 prefixed Indian numbers consistently
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length === 10) return digits;
  // Preserve full international digits instead of slicing last 10 digits to avoid collisions
  return digits.startsWith('0') ? '' : digits;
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

function maskApiKey(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  if (clean.length <= 10) return `${clean.slice(0, 2)}••••${clean.slice(-2)}`;
  const prefixLen = clean.startsWith('sk-or-v1-') ? 9 : clean.startsWith('sk-ant-') ? 7 : clean.startsWith('sk-proj-') ? 8 : 5;
  return `${clean.slice(0, prefixLen)}••••••${clean.slice(-4)}`;
}

/**
 * Hashes user passwords using scrypt with a unique random 16-byte salt per account.
 */
function hashPassword(password) {
  const raw = String(password || '');
  if (raw.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(raw, salt, 64).toString('hex');
  return `scrypt1:${salt}:${derived}`;
}

/**
 * Constant-time verification of plaintext password against a stored scrypt1 hash.
 */
function verifyPassword(password, storedHash) {
  const raw = String(password || '');
  const stored = String(storedHash || '');
  if (!raw || !stored.startsWith('scrypt1:')) return false;
  const parts = stored.split(':');
  if (parts.length !== 3) return false;
  try {
    const salt = parts[1];
    const expectedBuf = Buffer.from(parts[2], 'hex');
    const actualBuf = crypto.scryptSync(raw, salt, 64);
    if (expectedBuf.length !== actualBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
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

function isSecureRequest(req) {
  if (!req) return false;
  if (req.socket?.encrypted) return true;
  const proto = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

function buildSessionCookieHeader(token, maxAgeSeconds = 60 * 60 * 24 * 7, isSecure = false) {
  const parts = [`${COOKIE_NAME}=${token}`, 'HttpOnly', 'Path=/', 'SameSite=Lax'];
  if (typeof maxAgeSeconds === 'number' && Number.isFinite(maxAgeSeconds) && maxAgeSeconds >= 0) {
    parts.push(`Max-Age=${Math.floor(maxAgeSeconds)}`);
  }
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function buildClearSessionCookieHeader(isSecure = false) {
  const parts = [`${COOKIE_NAME}=`, 'HttpOnly', 'Path=/', 'SameSite=Lax', 'Max-Age=0'];
  if (isSecure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

/**
 * Signs a short-lived HMAC-SHA256 payment order token for sandbox checkout tamper protection.
 */
function signPaymentOrderToken({ orderId, userKey, planCode, amountPaise, expiresAtMs }) {
  const payload = `${orderId}|${userKey}|${planCode}|${amountPaise}|${expiresAtMs}`;
  return crypto.createHmac('sha256', getSessionSecretBytes()).update(payload, 'utf8').digest('hex');
}

function verifyPaymentOrderToken({ orderId, userKey, planCode, amountPaise, expiresAtMs }, token) {
  const raw = String(token || '').trim();
  if (!raw || Date.now() > Number(expiresAtMs || 0)) return false;
  const expected = signPaymentOrderToken({ orderId, userKey, planCode, amountPaise, expiresAtMs });
  const a = Buffer.from(raw, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * Verifies official Razorpay checkout signature: HMAC_SHA256(order_id + "|" + payment_id, secret).
 */
function verifyRazorpaySignature(orderId, paymentId, signature, keySecret) {
  const cleanOrder = String(orderId || '').trim();
  const cleanPay = String(paymentId || '').trim();
  const cleanSig = String(signature || '').trim();
  const secret = String(keySecret || '').trim();
  if (!cleanOrder || !cleanPay || !cleanSig || !secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${cleanOrder}|${cleanPay}`, 'utf8').digest('hex');
  const a = Buffer.from(cleanSig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function maskPaymentId(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return '';
  if (clean.length <= 8) return `${clean.slice(0, 2)}••••${clean.slice(-2)}`;
  return `${clean.slice(0, 4)}••••••${clean.slice(-4)}`;
}

module.exports = {
  encryptField,
  decryptField,
  normalizeMobile,
  blindHash,
  maskMobile,
  maskEmail,
  maskApiKey,
  hashPassword,
  verifyPassword,
  signSessionToken,
  verifySessionCookie,
  isSecureRequest,
  buildSessionCookieHeader,
  buildClearSessionCookieHeader,
  signPaymentOrderToken,
  verifyPaymentOrderToken,
  verifyRazorpaySignature,
  maskPaymentId,
};
