import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { loginSchema } from './login.schema';
import { loginUser } from './login.service';

export async function loginController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = loginSchema.parse(request.body);
    const result = await loginUser(input);

    response.status(200).json(result);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid login data'));
      return;
    }

    next(error);
  }
}
