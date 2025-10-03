// src/app.js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import dealsRoutes from './routes/deals.routes.js';
import visitsRoutes from './routes/visits.routes.js';
import objectivesRoutes from './routes/objectives.routes.js';
import statsRoutes from './routes/stats.routes.js';


const app = express();

// CORS sécurisé : whitelist en production, ouvert en dev
const allowedOrigins = process.env.NODE_ENV === 'production'
	? [
			'http://localhost:3000', // à adapter avec ton vrai domaine frontend
			'https://ton-domaine.com'
		]
	: true;
app.use(cors({
	origin: allowedOrigins,
	credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/deals', dealsRoutes);
app.use('/api/visits', visitsRoutes);
app.use('/api/objectives', objectivesRoutes);
app.use('/api/stats', statsRoutes);
 


// <-- l’error handler DOIT être après les routes
app.use(errorHandler);

export default app;
