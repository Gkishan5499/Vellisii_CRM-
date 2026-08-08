import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, UserTokenPayload } from '../config/jwt';
import { AppError } from './errorHandler';

export interface AuthenticatedRequest extends Request {
  user?: UserTokenPayload;
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    let token = '';

    // Check cookies first
    if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    }
    // Then check Authorization Header
    else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token || token === 'null' || token === 'undefined') {
      return next(new AppError('You are not logged in. Please log in to get access.', 401));
    }

    try {
      const decoded = verifyAccessToken(token);
      req.user = decoded;
      next();
    } catch (err: any) {
      return next(new AppError('Invalid token or token has expired. Please authenticate again.', 401));
    }
  } catch (error) {
    next(error);
  }
};
