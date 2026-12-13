import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { authRouter } from './routes/auth.routes';
import { bookingsRouter } from './routes/bookings.routes';
import { eventsRouter } from './routes/events.routes';
import { testRouter } from './routes/test.routes';

export const app = express();

app.use(express.json());
app.use(
  cors({
    origin: [env.CORS_ORIGIN, 'http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type'],
  }),
);

app.use('/api/auth', authRouter);
app.use('/api', bookingsRouter);
app.use('/api', eventsRouter);

if (env.NODE_ENV === 'test') {
  app.use('/api/test', testRouter);
}

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    service: 'event-ticket-booking-api',
  });
});

app.use(errorHandler);
