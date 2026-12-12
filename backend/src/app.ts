import express from 'express';
import { errorHandler } from './middleware/errorHandler';

export const app = express();

app.use(express.json());

app.get('/api/health', (_request, response) => {
  response.status(200).json({
    status: 'ok',
    service: 'event-ticket-booking-api',
  });
});

app.use(errorHandler);
