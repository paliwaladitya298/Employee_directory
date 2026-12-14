import jwt from 'jsonwebtoken';

const DEFAULT_COOKIE_NAME = 'emp_dir_token';

const parseExpiryMs = (expiresIn) => {
  if (typeof expiresIn === 'number') return expiresIn * 1000;
  const match = String(expiresIn || '7d').match(/^(\d+)([smhd])$/i);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
};

export const getCookieName = () => process.env.COOKIE_NAME || DEFAULT_COOKIE_NAME;

export const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

export const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: parseExpiryMs(process.env.JWT_EXPIRES_IN || '7d'),
  };
};

export const setAuthCookie = (res, token) => {
  res.cookie(getCookieName(), token, getCookieOptions());
};

export const clearAuthCookie = (res) => {
  const { maxAge: _maxAge, ...baseOptions } = getCookieOptions();
  res.clearCookie(getCookieName(), baseOptions);
};
