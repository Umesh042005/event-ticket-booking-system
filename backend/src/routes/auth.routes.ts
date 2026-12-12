import { Router } from 'express';
import { loginController } from '../modules/auth/login.controller';
import { registerController } from '../modules/auth/register.controller';

export const authRouter = Router();

authRouter.post('/register', registerController);
authRouter.post('/login', loginController);
