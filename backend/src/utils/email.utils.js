import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

async function getTransporter() {
  if (!env.smtpHost || !env.smtpUser) {
    return null;
  }
  if (cachedTransporter) return cachedTransporter;
  cachedTransporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
  return cachedTransporter;
}

/**
 * Sends password-reset email when SMTP configured; otherwise logs link (dev DX).
 */
export async function sendPasswordResetEmail(to, resetUrl, userName = '') {
  const text = [
    `Hi${userName ? ` ${userName}` : ''},`,
    '',
    'You requested a password reset.',
    '',
    resetUrl ? `Reset link (expires in 1 hour): ${resetUrl}` : 'No link generated.',
    '',
    'If you did not ask for this, ignore this email.',
  ].join('\n');

  const transporter = await getTransporter();

  if (!transporter) {
    console.warn('[email] SMTP not configured. Reset link:', resetUrl || '(none)');
    return { sent: false, preview: resetUrl };
  }

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject: 'Reset your password',
    text,
    html: `<p>Hi${userName ? ` ${escapeHtml(userName)}` : ''},</p>
      <p>You requested a password reset.</p>
      <p><a href="${escapeHtml(resetUrl)}">Reset password</a></p>
      <p>If you did not ask for this, ignore this email.</p>`,
  });

  return { sent: true };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
