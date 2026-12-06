// File: src/lib/session.js
// Description: Lightweight HMAC-SHA256 signed session token utility for HTTP-only auth cookies.

import crypto from 'crypto';

export const SESSION_COOKIE_NAME = 'it_inventory_session';

const SECRET = process.env.AUTH_SECRET || 'dev-fallback-secret-change-in-env';

// Function: createSessionToken
// Signs a JSON payload and returns a base64url token.
export function createSessionToken(payload, maxAgeSeconds) {
  const data = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + maxAgeSeconds,
  };

  const encodedPayload = Buffer.from(JSON.stringify(data)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

// Function: verifySessionToken
// Verifies signature and expiration, returning the payload or null.
export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;

  const [encodedPayload, signature] = token.split('.');
  if (!encodedPayload || !signature) return null;

  const expectedSignature = crypto
    .createHmac('sha256', SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    );

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}