import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth';
import { AppError } from './errorHandler';

export const restrictTo = (...allowedRoles: string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('User session not found on request context.', 401));
    }

    const { role } = req.user;

    // Super Admin has universal override privileges
    if (role === 'Super Admin') {
      return next();
    }

    if (!allowedRoles.includes(role)) {
      return next(
        new AppError(
          `Access Denied: Your role '${role}' does not have permission to access this resource.`,
          403
        )
      );
    }

    next();
  };
};
