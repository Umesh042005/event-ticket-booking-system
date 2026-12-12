import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { AppError } from './errorHandler';

const tokenPayloadSchema = z.object({
  userId: z.number().int().positive(),
});

const authenticationError = () => new AppError(401, 'Authentication required');

export const authenticate: RequestHandler = async (request, _response, next) => {
  const authorization = request.header('authorization');
  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  const token = match?.[1];

  if (!token) {
    next(authenticationError());
    return;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const payload = tokenPayloadSchema.safeParse(decoded);

    if (!payload.success) {
      next(authenticationError());
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.data.userId },
      select: { id: true, name: true, email: true, role: true },
    });

    if (!user) {
      next(authenticationError());
      return;
    }

    request.user = user;
    next();
  } catch {
    next(authenticationError());
  }
};
