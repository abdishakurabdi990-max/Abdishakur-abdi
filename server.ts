import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { buildVerificationEmail } from './server/emailTemplates.ts';

dotenv.config();

const OWNER_ADMIN_EMAIL = 'abdishakurabdi990@gmail.com';
const PORT = 3000;
const SESSION_COOKIE_NAME = 'sb_owner_session';
const DATA_DIR = path.resolve(process.cwd(), '.data');
const OWNER_AUTH_FILE = path.join(DATA_DIR, 'owner-auth.json');

interface OwnerAuthRecord {
  email: string;
  passwordHash: string;
  salt: string;
  updatedAt: string;
}

interface PendingVerificationChallenge {
  codeHash: string;
  expiresAt: number;
  attempts: number;
  purpose: 'login' | 'reset' | 'signup';
  createdAt: string;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const pendingChallenges = new Map<string, PendingVerificationChallenge>();

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function hashOtpCode(code: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(code.trim()).digest('hex');
}

function verifyOtpHash(code: string, expectedHash: string): boolean {
  const candidateBuf = Buffer.from(hashOtpCode(code), 'hex');
  const expectedBuf = Buffer.from(expectedHash, 'hex');
  if (candidateBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, expectedBuf);
}

function readOwnerRecord(): OwnerAuthRecord | null {
  try {
    if (!fs.existsSync(OWNER_AUTH_FILE)) {
      const envPassword = process.env.OWNER_ADMIN_PASSWORD?.trim();
      if (envPassword && envPassword.length >= 8) {
        const { hash, salt } = hashPassword(envPassword);
        const seeded: OwnerAuthRecord = {
          email: OWNER_ADMIN_EMAIL,
          passwordHash: hash,
          salt,
          updatedAt: new Date().toISOString(),
        };
        writeOwnerRecord(seeded);
        return seeded;
      }
      return null;
    }
    const raw = fs.readFileSync(OWNER_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as OwnerAuthRecord;
    if (parsed && parsed.email && parsed.passwordHash && parsed.salt) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeOwnerRecord(record: OwnerAuthRecord): void {
  ensureDataDir();
  fs.writeFileSync(OWNER_AUTH_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
}

function signSessionToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({
      email,
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): { email: string; role: string } | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      role: string;
      exp: number;
    };
    if (!parsed.email || parsed.exp < Date.now()) return null;
    return { email: parsed.email, role: parsed.role };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

function setSessionCookie(res: express.Response, token: string): void {
  const maxAgeSec = 7 * 24 * 60 * 60;
  const isProd = process.env.NODE_ENV === 'production';
  const secureFlag = isProd ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${maxAgeSec}${secureFlag}`
  );
}

function clearSessionCookie(res: express.Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0`
  );
}

function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!local || !domain) return '***';
  const head = local.slice(0, 2);
  const tail = local.slice(-1);
  return `${head}***${tail}@${domain}`;
}

type EmailProvider = 'gmail_smtp' | 'custom_smtp' | 'resend' | 'unconfigured';

function cleanEnvSecret(val: string | undefined): string {
  return (val || '').trim().replace(/^["']|["']$/g, '').trim();
}

function isRealSecretValue(val: string | undefined): boolean {
  const clean = cleanEnvSecret(val);
  if (!clean) return false;
  if (/^(MY_|YOUR_|PLACEHOLDER|REPLACE_|TODO|CHANGE_ME)/i.test(clean)) return false;
  return true;
}

function getEmailProvider(): EmailProvider {
  if (isRealSecretValue(process.env.GMAIL_APP_PASSWORD)) {
    return 'gmail_smtp';
  }
  const smtpHost = cleanEnvSecret(process.env.SMTP_HOST);
  if (
    isRealSecretValue(smtpHost) &&
    smtpHost.includes('.') &&
    isRealSecretValue(process.env.SMTP_USER) &&
    isRealSecretValue(process.env.SMTP_PASS)
  ) {
    return 'custom_smtp';
  }
  if (isRealSecretValue(process.env.RESEND_API_KEY)) {
    return 'resend';
  }
  return 'unconfigured';
}

function isEmailDeliveryConfigured(): boolean {
  return getEmailProvider() !== 'unconfigured';
}

function resolveAppUrl(req?: express.Request): string {
  const envUrl = cleanEnvSecret(process.env.APP_URL);
  if (isRealSecretValue(envUrl) && /^https?:\/\//i.test(envUrl)) {
    return envUrl;
  }
  if (req) {
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
    const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').toString().split(',')[0].trim();
    if (host && /^[a-z0-9.-]+(:\d+)?$/i.test(host) && !/^127\.0\.0\.1|^localhost/i.test(host)) {
      return `${proto === 'http' ? 'http' : 'https'}://${host}`;
    }
  }
  return 'https://suuqbaba.com';
}

async function sendRealVerificationEmail(params: {
  to: string;
  code: string;
  purpose: 'login' | 'reset' | 'signup';
  isOwner: boolean;
  appUrl?: string;
}): Promise<{ delivered: boolean; provider: EmailProvider; errorMessage?: string }> {
  const provider = getEmailProvider();
  const { to, code, purpose, isOwner, appUrl } = params;

  const { subject, html, text } = buildVerificationEmail({
    recipientEmail: to,
    code,
    purpose,
    isOwner,
    expiresInMinutes: 5,
    appUrl,
  });

  const errorMessages: string[] = [];

  if (isRealSecretValue(process.env.GMAIL_APP_PASSWORD)) {
    const gmailUser = (cleanEnvSecret(process.env.GMAIL_USER) || OWNER_ADMIN_EMAIL).toLowerCase();
    const gmailAppPass = cleanEnvSecret(process.env.GMAIL_APP_PASSWORD).replace(/\s+/g, '');
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        connectionTimeout: 7000,
        greetingTimeout: 7000,
        socketTimeout: 9000,
        auth: {
          user: gmailUser,
          pass: gmailAppPass,
        },
      });
      await transporter.sendMail({
        from: `SuuqBaba Security <${gmailUser}>`,
        to,
        subject,
        text,
        html,
      });
      return { delivered: true, provider: 'gmail_smtp' };
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Gmail SMTP delivery failed';
      if (/535|BadCredentials|Username and Password not accepted/i.test(rawMsg)) {
        errorMessages.push(
          `Gmail diiday GMAIL_APP_PASSWORD (${gmailUser}): Fadlan ha gelin password-kaaga caadiga ah ee Gmail. Sameyso "App Password" 16-xaraf ah (Google Account -> Security -> 2-Step Verification -> App passwords) kuna beddel Secret-ka GMAIL_APP_PASSWORD.`
        );
      } else {
        errorMessages.push(`Gmail SMTP error: ${rawMsg}`);
      }
    }
  }

  const smtpHost = cleanEnvSecret(process.env.SMTP_HOST);
  if (
    isRealSecretValue(smtpHost) &&
    smtpHost.includes('.') &&
    isRealSecretValue(process.env.SMTP_USER) &&
    isRealSecretValue(process.env.SMTP_PASS)
  ) {
    const port = Number(cleanEnvSecret(process.env.SMTP_PORT) || '465');
    const secure = cleanEnvSecret(process.env.SMTP_SECURE) !== 'false' && port === 465;
    const user = cleanEnvSecret(process.env.SMTP_USER);
    const pass = cleanEnvSecret(process.env.SMTP_PASS);
    const from = cleanEnvSecret(process.env.SMTP_FROM) || `SuuqBaba Security <${user}>`;
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port,
        secure,
        connectionTimeout: 7000,
        greetingTimeout: 7000,
        socketTimeout: 9000,
        auth: { user, pass },
      });
      await transporter.sendMail({ from, to, subject, text, html });
      return { delivered: true, provider: 'custom_smtp' };
    } catch (err) {
      errorMessages.push(err instanceof Error ? err.message : 'Custom SMTP delivery failed');
    }
  }

  if (isRealSecretValue(process.env.RESEND_API_KEY)) {
    const resendApiKey = cleanEnvSecret(process.env.RESEND_API_KEY);
    const fromEmail = cleanEnvSecret(process.env.RESEND_FROM_EMAIL) || 'SuuqBaba Security <onboarding@resend.dev>';
    try {
      const emailResp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(7000),
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [to],
          subject,
          text,
          html,
        }),
      });
      if (emailResp.ok) {
        return { delivered: true, provider: 'resend' };
      }
      if (errorMessages.length === 0) {
        let friendlyErr = `Email service returned HTTP ${emailResp.status}`;
        try {
          const parsed = (await emailResp.json()) as { message?: string };
          if (parsed?.message) {
            friendlyErr = `Email provider error: ${parsed.message}. Please verify RESEND_API_KEY or configure a 16-character GMAIL_APP_PASSWORD in Secrets.`;
          }
        } catch {
          // ignore JSON parse failure
        }
        errorMessages.push(friendlyErr);
      }
    } catch (err) {
      if (errorMessages.length === 0) {
        errorMessages.push(err instanceof Error ? err.message : 'Resend API delivery failed');
      }
    }
  }

  if (provider === 'unconfigured') {
    return {
      delivered: false,
      provider: 'unconfigured',
      errorMessage:
        'Email delivery is not configured. Set a 16-character GMAIL_APP_PASSWORD (or SMTP_* / RESEND_API_KEY) in environment secrets.',
    };
  }

  return {
    delivered: false,
    provider,
    errorMessage: errorMessages[0] || 'Could not deliver verification email.',
  };
}

async function issueEmailVerificationCode(
  targetEmail: string,
  purpose: 'login' | 'reset' | 'signup',
  isOwner: boolean,
  appUrl?: string
): Promise<{
  success: boolean;
  maskedEmail: string;
  expiresInSeconds: number;
  provider: EmailProvider;
  emailNotConfigured?: boolean;
  errorMessage?: string;
}> {
  const key = targetEmail.trim().toLowerCase();
  const code = String(crypto.randomInt(100000, 1000000));
  const expiresInSeconds = 300;

  pendingChallenges.set(key, {
    codeHash: hashOtpCode(code),
    expiresAt: Date.now() + expiresInSeconds * 1000,
    attempts: 0,
    purpose,
    createdAt: new Date().toISOString(),
  });

  const sent = await sendRealVerificationEmail({
    to: key,
    code,
    purpose,
    isOwner,
    appUrl,
  });

  if (!sent.delivered) {
    // Fail-closed: remove un-delivered challenge and never leak any OTP code to caller
    pendingChallenges.delete(key);
    return {
      success: false,
      maskedEmail: maskEmail(key),
      expiresInSeconds,
      provider: sent.provider,
      emailNotConfigured: sent.provider === 'unconfigured',
      errorMessage: sent.errorMessage,
    };
  }

  return {
    success: true,
    maskedEmail: maskEmail(key),
    expiresInSeconds,
    provider: sent.provider,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, emailDeliveryReady: isEmailDeliveryConfigured() });
  });

  app.get('/api/auth/owner/status', (_req, res) => {
    const record = readOwnerRecord();
    res.json({
      ownerEmail: OWNER_ADMIN_EMAIL,
      passwordConfigured: Boolean(record),
      emailDeliveryReady: isEmailDeliveryConfigured(),
      emailProvider: getEmailProvider(),
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (!session || session.email.toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      email: session.email,
      role: 'admin',
    });
  });

  // First-run personal password setup for abdishakurabdi990@gmail.com
  // Requires real email delivery to be configured so verification code is sent strictly to Gmail
  app.post('/api/auth/owner/setup-password', async (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || email.trim().toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.status(403).json({ success: false, message: 'Forbidden: Owner email mismatch.' });
      return;
    }
    if (readOwnerRecord()) {
      res.status(409).json({
        success: false,
        message: 'Owner password is already configured. Please sign in or use password recovery.',
      });
      return;
    }
    if (!password || password.length < 8) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
      return;
    }
    if (!isEmailDeliveryConfigured()) {
      res.status(503).json({
        success: false,
        emailNotConfigured: true,
        message:
          'Gmail delivery is not configured yet. Add GMAIL_APP_PASSWORD (or RESEND_API_KEY) in Server Secrets before activating owner login.',
      });
      return;
    }

    const { hash, salt } = hashPassword(password);
    const dispatch = await issueEmailVerificationCode(OWNER_ADMIN_EMAIL, 'login', true, resolveAppUrl(req));
    if (!dispatch.success) {
      res.status(503).json({
        success: false,
        emailNotConfigured: dispatch.emailNotConfigured,
        message:
          dispatch.errorMessage || 'Could not send verification code to Gmail. Check mail configuration.',
      });
      return;
    }

    writeOwnerRecord({
      email: OWNER_ADMIN_EMAIL,
      passwordHash: hash,
      salt,
      updatedAt: new Date().toISOString(),
    });

    res.json({
      success: true,
      requiresVerificationCode: true,
      maskedEmail: dispatch.maskedEmail,
      expiresInSeconds: dispatch.expiresInSeconds,
      deliveryChannel: 'email',
      provider: dispatch.provider,
    });
  });

  // Owner password login step 1 -> verifies password hash, then sends fresh 6-digit code STRICTLY to Gmail
  app.post('/api/auth/owner/login', async (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || email.trim().toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.status(403).json({ success: false, message: 'Invalid owner email.' });
      return;
    }

    const record = readOwnerRecord();
    if (!record) {
      res.status(409).json({
        success: false,
        needsPasswordSetup: true,
        message: 'Personal owner password not set yet. Create your owner password first.',
      });
      return;
    }

    if (!password || !verifyPassword(password, record.salt, record.passwordHash)) {
      res.status(401).json({
        success: false,
        message: 'Incorrect owner password.',
      });
      return;
    }

    const dispatch = await issueEmailVerificationCode(OWNER_ADMIN_EMAIL, 'login', true, resolveAppUrl(req));
    if (!dispatch.success) {
      res.status(503).json({
        success: false,
        emailDeliveryFailed: true,
        emailNotConfigured: dispatch.emailNotConfigured,
        message:
          dispatch.errorMessage ||
          'Unable to send verification code to Gmail. Configure GMAIL_APP_PASSWORD or RESEND_API_KEY.',
      });
      return;
    }

    res.json({
      success: true,
      requiresVerificationCode: true,
      maskedEmail: dispatch.maskedEmail,
      expiresInSeconds: dispatch.expiresInSeconds,
      deliveryChannel: 'email',
      provider: dispatch.provider,
    });
  });

  // Resend or initiate passwordless OTP login for owner -> sends fresh 6-digit code STRICTLY to Gmail
  app.post('/api/auth/owner/send-code', async (req, res) => {
    try {
      const { email, purpose } = (req.body || {}) as { email?: string; purpose?: 'login' | 'reset' };
      if (!email || email.trim().toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
        res.status(403).json({ success: false, message: 'Invalid owner email.' });
        return;
      }

      const record = readOwnerRecord();
      if (!record && purpose !== 'reset') {
        res.status(409).json({
          success: false,
          needsPasswordSetup: true,
          message: 'Personal owner password not set yet. Create your owner password first.',
        });
        return;
      }

      const dispatch = await issueEmailVerificationCode(
        OWNER_ADMIN_EMAIL,
        purpose === 'reset' ? 'reset' : 'login',
        true,
        resolveAppUrl(req)
      );

      if (!dispatch.success) {
        res.status(503).json({
          success: false,
          emailDeliveryFailed: true,
          emailNotConfigured: dispatch.emailNotConfigured,
          message:
            dispatch.errorMessage ||
            'Unable to send verification code to Gmail. Configure GMAIL_APP_PASSWORD or RESEND_API_KEY.',
        });
        return;
      }

      res.json({
        success: true,
        maskedEmail: dispatch.maskedEmail,
        expiresInSeconds: dispatch.expiresInSeconds,
        deliveryChannel: 'email',
        provider: dispatch.provider,
      });
    } catch (err) {
      res.status(503).json({
        success: false,
        emailDeliveryFailed: true,
        message: err instanceof Error ? err.message : 'Unable to send verification code.',
      });
    }
  });

  // Verify the single-use 6-digit verification code and mint signed HttpOnly session cookie
  app.post('/api/auth/owner/verify-code', (req, res) => {
    const { email, code } = req.body as { email?: string; code?: string };
    if (!email || email.trim().toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.status(403).json({ success: false, message: 'Invalid owner email.' });
      return;
    }

    const cleanCode = (code || '').trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      res.status(400).json({ success: false, message: 'Enter a valid 6-digit verification code.' });
      return;
    }

    const key = OWNER_ADMIN_EMAIL.toLowerCase();
    const challenge = pendingChallenges.get(key);
    if (!challenge || challenge.purpose !== 'login') {
      res.status(400).json({
        success: false,
        message: 'No active verification code found. Please request a new code.',
      });
      return;
    }

    if (Date.now() > challenge.expiresAt) {
      pendingChallenges.delete(key);
      res.status(400).json({
        success: false,
        message: 'Verification code expired. Please request a new code.',
      });
      return;
    }

    if (challenge.attempts >= 5) {
      pendingChallenges.delete(key);
      res.status(429).json({
        success: false,
        message: 'Too many failed verification attempts. Request a new code.',
      });
      return;
    }

    if (!verifyOtpHash(cleanCode, challenge.codeHash)) {
      challenge.attempts += 1;
      res.status(401).json({
        success: false,
        message: 'Incorrect verification code.',
      });
      return;
    }

    pendingChallenges.delete(key);
    const token = signSessionToken(OWNER_ADMIN_EMAIL);
    setSessionCookie(res, token);

    res.json({
      success: true,
      email: OWNER_ADMIN_EMAIL,
      role: 'admin',
    });
  });

  // Reset owner password using a valid fresh 6-digit verification code sent to Gmail
  app.post('/api/auth/owner/reset-password', (req, res) => {
    const { email, code, newPassword } = req.body as {
      email?: string;
      code?: string;
      newPassword?: string;
    };
    if (!email || email.trim().toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.status(403).json({ success: false, message: 'Invalid owner email.' });
      return;
    }

    const cleanCode = (code || '').trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      res.status(400).json({ success: false, message: 'Enter a valid 6-digit verification code.' });
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
      return;
    }

    const key = OWNER_ADMIN_EMAIL.toLowerCase();
    const challenge = pendingChallenges.get(key);
    if (!challenge || challenge.purpose !== 'reset' || Date.now() > challenge.expiresAt) {
      res.status(400).json({
        success: false,
        message: 'Recovery verification code is missing or expired.',
      });
      return;
    }

    if (challenge.attempts >= 5) {
      pendingChallenges.delete(key);
      res.status(429).json({
        success: false,
        message: 'Too many failed recovery attempts. Request a new code.',
      });
      return;
    }

    if (!verifyOtpHash(cleanCode, challenge.codeHash)) {
      challenge.attempts += 1;
      res.status(401).json({ success: false, message: 'Incorrect recovery verification code.' });
      return;
    }

    pendingChallenges.delete(key);
    const { hash, salt } = hashPassword(newPassword);
    writeOwnerRecord({
      email: OWNER_ADMIN_EMAIL,
      passwordHash: hash,
      salt,
      updatedAt: new Date().toISOString(),
    });

    res.json({ success: true });
  });

  // Authenticated password update from Admin Portal Security Settings
  app.post('/api/auth/owner/change-password', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
    if (!session || session.email.toLowerCase() !== OWNER_ADMIN_EMAIL.toLowerCase()) {
      res.status(401).json({ success: false, message: 'Owner authentication required.' });
      return;
    }

    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };

    const record = readOwnerRecord();
    if (record && (!currentPassword || !verifyPassword(currentPassword, record.salt, record.passwordHash))) {
      res.status(401).json({ success: false, message: 'Current password is incorrect.' });
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      res.status(400).json({ success: false, message: 'New password must be at least 8 characters.' });
      return;
    }

    const { hash, salt } = hashPassword(newPassword);
    writeOwnerRecord({
      email: OWNER_ADMIN_EMAIL,
      passwordHash: hash,
      salt,
      updatedAt: new Date().toISOString(),
    });

    res.json({ success: true });
  });

  // Non-owner buyer/supplier verification email dispatch (never exposes codes in API response)
  app.post('/api/auth/user/send-code', async (req, res) => {
    try {
      const { email, purpose } = (req.body || {}) as { email?: string; purpose?: 'login' | 'reset' | 'signup' };
      const cleanEmail = (email || '').trim().toLowerCase();
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        res.status(400).json({ success: false, message: 'Valid email address is required.' });
        return;
      }
      if (cleanEmail === OWNER_ADMIN_EMAIL.toLowerCase()) {
        res.status(403).json({ success: false, message: 'Use owner verification endpoint.' });
        return;
      }

      const normalizedPurpose: 'login' | 'reset' | 'signup' =
        purpose === 'reset' ? 'reset' : purpose === 'signup' ? 'signup' : 'login';

      const dispatch = await issueEmailVerificationCode(
        cleanEmail,
        normalizedPurpose,
        false,
        resolveAppUrl(req)
      );
      if (!dispatch.success) {
        res.status(503).json({
          success: false,
          emailDeliveryFailed: true,
          emailNotConfigured: dispatch.emailNotConfigured,
          message:
            dispatch.errorMessage ||
            'Email delivery is not configured yet. Please configure server email secrets.',
        });
        return;
      }

      res.json({
        success: true,
        maskedEmail: dispatch.maskedEmail,
        expiresInSeconds: dispatch.expiresInSeconds,
      });
    } catch (err) {
      res.status(503).json({
        success: false,
        emailDeliveryFailed: true,
        message: err instanceof Error ? err.message : 'Unable to send email verification code.',
      });
    }
  });

  app.post('/api/auth/user/verify-code', (req, res) => {
    const { email, code, purpose } = req.body as {
      email?: string;
      code?: string;
      purpose?: 'login' | 'reset' | 'signup';
    };
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanCode = (code || '').trim();
    if (!cleanEmail || !/^\d{6}$/.test(cleanCode)) {
      res.status(400).json({ success: false, message: 'Valid email and 6-digit code are required.' });
      return;
    }

    const challenge = pendingChallenges.get(cleanEmail);
    const expectedPurpose: 'login' | 'reset' | 'signup' =
      purpose === 'reset' ? 'reset' : purpose === 'signup' ? 'signup' : 'login';
    if (!challenge || challenge.purpose !== expectedPurpose || Date.now() > challenge.expiresAt) {
      res.status(400).json({ success: false, message: 'Verification code missing or expired.' });
      return;
    }
    if (challenge.attempts >= 5) {
      pendingChallenges.delete(cleanEmail);
      res.status(429).json({ success: false, message: 'Too many failed attempts. Request a new code.' });
      return;
    }
    if (!verifyOtpHash(cleanCode, challenge.codeHash)) {
      challenge.attempts += 1;
      res.status(401).json({ success: false, message: 'Incorrect verification code.' });
      return;
    }

    pendingChallenges.delete(cleanEmail);
    res.json({ success: true });
  });

  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ success: true });
  });

  // Never let unknown /api routes or runtime errors fall through to HTML SPA fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (req.path.startsWith('/api')) {
      res.status(500).json({
        success: false,
        message: err instanceof Error ? err.message : 'Internal server error.',
      });
      return;
    }
    next(err);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SuuqBaba server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
