import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.JWT_SECRET || 'vellisii_portal_default_access_secret_998811';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'vellisii_portal_default_refresh_secret_223344';

export interface UserTokenPayload {
  userId: string;
  email: string;
  role: string;
  name?: string;
}

export const generateAccessToken = (payload: UserTokenPayload): string => {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: (process.env.JWT_EXPIRES_IN as any) || '7d' });
};

export const generateRefreshToken = (payload: UserTokenPayload): string => {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
};

export const verifyAccessToken = (token: string): UserTokenPayload => {
  return jwt.verify(token, ACCESS_SECRET) as UserTokenPayload;
};

export const verifyRefreshToken = (token: string): UserTokenPayload => {
  return jwt.verify(token, REFRESH_SECRET) as UserTokenPayload;
};

export const generateTrustedDeviceToken = (payload: { email: string; userId?: string }): string => {
  return jwt.sign({ ...payload, type: 'trusted_device_30d' }, ACCESS_SECRET, { expiresIn: '30d' });
};

export const verifyTrustedDeviceToken = (token: string): { email: string; userId?: string; type: string } | null => {
  try {
    const decoded: any = jwt.verify(token, ACCESS_SECRET);
    if (decoded && decoded.type === 'trusted_device_30d') {
      return decoded;
    }
    return null;
  } catch (e) {
    return null;
  }
};
