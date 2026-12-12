import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { AppError } from '../middleware/errorHandler';

export const testRouter = Router();

testRouter.get('/protected', authenticate, (request, response, next) => {
  if (!request.user) {
    next(new AppError(401, 'Authentication required'));
    return;
  }

  response.status(200).json({ user: request.user });
});

testRouter.get('/admin', authenticate, authorize('ADMIN'), (request, response, next) => {
  if (!request.user) {
    next(new AppError(401, 'Authentication required'));
    return;
  }

  response.status(200).json({ user: request.user });
});

testRouter.get('/user-or-admin', authenticate, authorize('USER', 'ADMIN'), (request, response, next) => {
  if (!request.user) {
    next(new AppError(401, 'Authentication required'));
    return;
  }

  response.status(200).json({ user: request.user });
});
