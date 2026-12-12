import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({ error: error.message });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const target = error.meta?.target;
    const targetFields = Array.isArray(target) ? target : [target];
    const message = targetFields.includes('eventCode')
      ? 'Event code is already registered'
      : 'Email is already registered';

    response.status(409).json({ error: message });
    return;
  }

  console.error(error);

  response.status(500).json({
    error: 'Internal Server Error',
  });
};
