import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';

export const app = express();

app.use(express.json());

app.use('/api/auth', authRouter);

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    service: 'event-ticket-booking-api',
  });
});

app.use(errorHandler);
