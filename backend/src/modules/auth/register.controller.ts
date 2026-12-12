import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { registerSchema } from './register.schema';
import { registerUser } from './register.service';

export async function registerController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = registerSchema.parse(request.body);
    const user = await registerUser(input);

    response.status(201).json({ user });
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid registration data'));
      return;
    }

    next(error);
  }
}
