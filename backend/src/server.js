// src/server.js
import app from './app.js';
import { env } from './config/env.js';


app.listen(env.PORT, () => {
	console.info(`API server started (port ${env.PORT})`);
});