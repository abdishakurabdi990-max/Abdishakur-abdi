export interface VerificationEmailParams {
  recipientEmail: string;
  code: string;
  purpose: 'login' | 'reset' | 'signup';
  isOwner: boolean;
  expiresInMinutes?: number;
  appUrl?: string;
}

export interface RenderedEmailContent {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHttpUrl(rawUrl: string | undefined): string {
  const fallback = 'https://suuqbaba.com';
  const trimmed = (rawUrl || '').trim().replace(/^["']|["']$/g, '');
  if (!trimmed || /^(MY_|YOUR_|PLACEHOLDER)/i.test(trimmed)) {
    return fallback;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().replace(/\/$/, '');
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export function buildVerificationEmail(params: VerificationEmailParams): RenderedEmailContent {
  const expiresInMinutes = params.expiresInMinutes ?? 5;
  const safeCode = escapeHtml(params.code.trim());
  const safeRecipient = escapeHtml(params.recipientEmail.trim());
  const portalUrl = sanitizeHttpUrl(params.appUrl);
  const safePortalUrl = escapeHtml(portalUrl);
  const year = new Date().getUTCFullYear();

  const isReset = params.purpose === 'reset';
  const isSignup = params.purpose === 'signup';

  const subject = isReset
    ? `SuuqBaba Password Reset Code: ${params.code}`
    : isSignup
    ? `Verify Your SuuqBaba Account Code: ${params.code}`
    : params.isOwner
    ? `SuuqBaba Owner Login Verification Code: ${params.code}`
    : `SuuqBaba Sign-In Verification Code: ${params.code}`;

  const preheader = isReset
    ? `Use verification code ${params.code} to reset your SuuqBaba password. Valid for ${expiresInMinutes} minutes.`
    : isSignup
    ? `Confirm your new SuuqBaba account with code ${params.code}. Valid for ${expiresInMinutes} minutes.`
    : `Your single-use SuuqBaba verification code is ${params.code}. Valid for ${expiresInMinutes} minutes.`;

  const badgeLabel = isReset
    ? 'PASSWORD RECOVERY'
    : isSignup
    ? 'EMAIL VERIFICATION'
    : params.isOwner
    ? 'OWNER ADMIN 2FA'
    : 'SIGN-IN VERIFICATION';

  const heading = isReset
    ? 'Reset Your SuuqBaba Password'
    : isSignup
    ? 'Verify Your Email Address on SuuqBaba'
    : params.isOwner
    ? 'Confirm Owner Portal Sign-In'
    : 'Verify Your SuuqBaba Sign-In';

  const introCopy = isReset
    ? 'We received a request to reset the password for your SuuqBaba B2B account. Enter the single-use 6-digit verification code below to set a new password.'
    : isSignup
    ? 'Welcome to SuuqBaba B2B Marketplace. Enter the single-use 6-digit verification code below to confirm your email address and activate your account.'
    : params.isOwner
    ? 'A sign-in attempt was initiated for the SuuqBaba Super Admin Console. Enter this single-use 6-digit verification code to unlock your session.'
    : 'Enter the single-use 6-digit verification code below on SuuqBaba to complete your secure sign-in.';

  const ctaLabel = isReset
    ? 'Open SuuqBaba &amp; Reset Password &rarr;'
    : isSignup
    ? 'Verify Email &amp; Open SuuqBaba &rarr;'
    : params.isOwner
    ? 'Return to SuuqBaba Owner Portal &rarr;'
    : 'Continue to SuuqBaba &rarr;';

  const text = [
    'SUUQBABA B2B GLOBAL MARKETPLACE',
    '====================================',
    '',
    heading,
    '',
    introCopy,
    '',
    `VERIFICATION CODE: ${params.code}`,
    `VALID FOR: ${expiresInMinutes} minutes (single-use only)`,
    `ACCOUNT: ${params.recipientEmail}`,
    '',
    `Open SuuqBaba: ${portalUrl}`,
    '',
    'Security Notice:',
    '- Never share this code with anyone. SuuqBaba staff will never ask for it.',
    '- If you did not request this code, ignore this email and review your account password immediately.',
    '',
    `© ${year} SuuqBaba B2B Wholesale & Trade Assurance`,
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" content="yes" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:#0f172a;">
  <!-- Hidden Preheader -->
  <div style="display:none;font-size:1px;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;mso-hide:all;">
    ${escapeHtml(preheader)}
  </div>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f1f5f9;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:580px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.08);">
          <!-- Top Brand Header -->
          <tr>
            <td style="background-color:#0f172a;padding:24px 32px;border-bottom:3px solid #f59e0b;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
                <tr>
                  <td align="left" valign="middle">
                    <span style="font-size:24px;font-weight:900;letter-spacing:-0.03em;color:#f59e0b;">Suuq</span><span style="font-size:24px;font-weight:800;letter-spacing:-0.03em;color:#ffffff;">Baba</span>
                    <span style="display:inline-block;margin-left:8px;padding:3px 8px;font-size:10px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#fde68a;background-color:#1e293b;border:1px solid #475569;border-radius:6px;vertical-align:middle;">B2B</span>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;padding:4px 10px;font-size:10px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:#34d399;background-color:#064e3b;border:1px solid #059669;border-radius:999px;">
                      TLS 1.3 SECURED
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <div style="margin-bottom:12px;">
                <span style="display:inline-block;padding:4px 10px;font-size:11px;font-weight:800;letter-spacing:0.1em;text-transform:uppercase;color:#b45309;background-color:#fef3c7;border:1px solid #fde68a;border-radius:6px;">
                  ${badgeLabel}
                </span>
              </div>

              <h1 style="margin:0 0 12px 0;font-size:22px;line-height:1.3;font-weight:800;color:#0f172a;">
                ${escapeHtml(heading)}
              </h1>

              <p style="margin:0 0 24px 0;font-size:14px;line-height:1.65;color:#475569;">
                ${escapeHtml(introCopy)}
              </p>

              <!-- Verification Code Card -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0f172a;border-radius:14px;border:1px solid #334155;margin-bottom:24px;">
                <tr>
                  <td align="center" style="padding:24px 20px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#94a3b8;margin-bottom:10px;">
                      SINGLE-USE VERIFICATION CODE
                    </div>
                    <div style="font-family:'Courier New',Courier,monospace;font-size:36px;line-height:1.1;font-weight:900;letter-spacing:0.32em;color:#fbbf24;padding:8px 0 8px 10px;">
                      ${safeCode}
                    </div>
                    <div style="margin-top:12px;font-size:12px;font-weight:600;color:#cbd5e1;">
                      Expires in <strong style="color:#ffffff;">${expiresInMinutes} minutes</strong> &middot; Valid for <strong style="color:#ffffff;">${safeRecipient}</strong>
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Primary CTA Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:24px;">
                <tr>
                  <td align="center">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" bgcolor="#f59e0b" style="border-radius:12px;background-color:#f59e0b;">
                          <a href="${safePortalUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:800;color:#0f172a;text-decoration:none;border-radius:12px;letter-spacing:0.02em;">
                            ${ctaLabel}
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Fallback Link -->
              <p style="margin:0 0 22px 0;font-size:12px;line-height:1.6;color:#64748b;text-align:center;">
                Button not working? Copy and open this link in your browser:<br />
                <a href="${safePortalUrl}" target="_blank" rel="noopener noreferrer" style="color:#b45309;font-weight:600;word-break:break-all;text-decoration:underline;">${safePortalUrl}</a>
              </p>

              <!-- Security Warning Panel -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f8fafc;border-left:4px solid #f59e0b;border-radius:8px;">
                <tr>
                  <td style="padding:14px 16px;">
                    <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">
                      Security Advisory / Digniin Amni
                    </div>
                    <p style="margin:0;font-size:12px;line-height:1.55;color:#475569;">
                      Never share this code with anyone. SuuqBaba support will never call, text, or ask for your 6-digit verification code. If you did not initiate this login, secure your password immediately.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;padding:20px 32px;border-top:1px solid #e2e8f0;text-align:center;">
              <p style="margin:0 0 6px 0;font-size:12px;font-weight:700;color:#334155;">
                SuuqBaba &middot; Global B2B Wholesale, Auctions &amp; Escrow Trade Assurance
              </p>
              <p style="margin:0;font-size:11px;color:#94a3b8;">
                Automated security message sent to ${safeRecipient} &middot; &copy; ${year} SuuqBaba
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}
