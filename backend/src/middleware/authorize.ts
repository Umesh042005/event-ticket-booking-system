import type { RequestHandler } from 'express';
import type { UserRole } from '@prisma/client';
import { AppError } from './errorHandler';

export const authorize = (...allowedRoles: UserRole[]): RequestHandler => {
  return (request, _response, next) => {
    if (!request.user) {
      next(new AppError(401, 'Authentication required'));
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(new AppError(403, 'Forbidden'));
      return;
    }

    next();
  };
};
