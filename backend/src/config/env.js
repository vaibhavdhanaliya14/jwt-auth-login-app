import dotenv from 'dotenv';

dotenv.config();

/**
 * Central place for configuration.
 * Validates required vars at startup so the server fails fast in misconfiguration.
 */
const requiredInProduction = [];

function requireEnv(name, defaultDevValue = '') {
  const v = process.env[name];
  if (v) return v;
  if (process.env.NODE_ENV === 'production') {
    requiredInProduction.push(name);
  }
  return defaultDevValue;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: requireEnv('MONGODB_URI', 'mongodb://127.0.0.1:27017/jwt-auth-app'),

  jwtAccessSecret: requireEnv(
    'JWT_ACCESS_SECRET',
    'dev-access-secret-change-me-in-production'
  ),
  jwtRefreshSecret: requireEnv(
    'JWT_REFRESH_SECRET',
    'dev-refresh-secret-change-me-in-production'
  ),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cookieSecure: process.env.COOKIE_SECURE === 'true',

  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpSecure: process.env.SMTP_SECURE === 'true',
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'JWT Auth <noreply@localhost>',
};

export function assertProductionEnv() {
  if (
    env.nodeEnv === 'production' &&
    (env.jwtAccessSecret.includes('dev-') ||
      env.jwtRefreshSecret.includes('dev-') ||
      env.jwtAccessSecret.length < 32 ||
      env.jwtRefreshSecret.length < 32)
  ) {
    console.warn(
      '[config] WARNING: Use strong JWT secrets (32+ chars) in production.'
    );
  }
  if (env.nodeEnv === 'production' && requiredInProduction.length) {
    throw new Error(
      `Missing required environment variables: ${requiredInProduction.join(', ')}`
    );
  }
}
