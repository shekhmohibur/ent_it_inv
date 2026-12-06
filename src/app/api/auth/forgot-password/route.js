// File: src/app/api/auth/forgot-password/route.js
// Description: Handles password reset code generation (POST) and verification/reset (PUT) using Email, Phone, or ID No.

import { NextResponse } from 'next/server';
import crypto from 'crypto';

// Persist token store across Next.js dev HMR reloads
const globalForReset = globalThis;
const resetTokenStore =
  globalForReset.__itInventoryResetTokens || new Map();
globalForReset.__itInventoryResetTokens = resetTokenStore;

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes

// Function: normalizeIdentifier
// Normalizes email, phone number, or ID no into a consistent lookup key.
function normalizeIdentifier(rawValue) {
  const trimmed = String(rawValue || '').trim();
  if (!trimmed) return '';

  // Normalize phone formatting (remove spaces and dashes)
  if (/^\+?[0-9\s-]+$/.test(trimmed)) {
    return trimmed.replace(/[\s-]/g, '');
  }

  return trimmed.toLowerCase();
}

// Handler: POST - Generate & issue 6-digit password reset code
export async function POST(request) {
  try {
    const body = await request.json();
    const identifierKey = normalizeIdentifier(body?.identifier);

    if (!identifierKey) {
      return NextResponse.json(
        { error: 'Please provide your email, phone number, or ID no.' },
        { status: 400 }
      );
    }

    const code = String(crypto.randomInt(100000, 999999));
    const expiresAt = Date.now() + CODE_TTL_MS;

    // Store reset code (swap with Prisma User + ResetToken lookup when DB models are added)
    resetTokenStore.set(identifierKey, { code, expiresAt });

    // Server-side log for local testing before SMTP/SMS is configured
    console.info(`[IT-Inventory Reset Code] ${identifierKey} -> ${code}`);

    const responsePayload = {
      message: 'Verification code sent. It expires in 10 minutes.',
    };

    // Expose code in non-production for immediate local testing
    if (process.env.NODE_ENV !== 'production') {
      responsePayload.devCode = code;
    }

    return NextResponse.json(responsePayload, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process reset request.' },
      { status: 500 }
    );
  }
}

// Handler: PUT - Verify reset code and update password
export async function PUT(request) {
  try {
    const body = await request.json();
    const identifierKey = normalizeIdentifier(body?.identifier);
    const code = String(body?.code || '').trim();
    const newPassword = body?.newPassword || '';

    if (!identifierKey || !code || !newPassword) {
      return NextResponse.json(
        { error: 'Account identifier, verification code, and new password are required.' },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters.' },
        { status: 400 }
      );
    }

    const record = resetTokenStore.get(identifierKey);

    if (!record) {
      return NextResponse.json(
        { error: 'No active reset request found. Please request a new code.' },
        { status: 400 }
      );
    }

    if (Date.now() > record.expiresAt) {
      resetTokenStore.delete(identifierKey);
      return NextResponse.json(
        { error: 'Verification code has expired. Please request a new code.' },
        { status: 400 }
      );
    }

    if (record.code !== code) {
      return NextResponse.json(
        { error: 'Invalid verification code.' },
        { status: 400 }
      );
    }

    // Consume token (update hashed password in Prisma here when DB models are added)
    resetTokenStore.delete(identifierKey);

    return NextResponse.json(
      { message: 'Password has been reset successfully.' },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to reset password.' },
      { status: 500 }
    );
  }
}