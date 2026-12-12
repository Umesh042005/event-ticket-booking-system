import { Router } from 'express';
import { registerController } from '../modules/auth/register.controller';

export const authRouter = Router();

authRouter.post('/register', registerController);
