import { Router } from 'express';
import { health } from '../controllers/health.ts';

export const routes = Router();
routes.get('/health', health);
