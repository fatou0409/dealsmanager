
import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Ajout d'un modèle d'historique d'objectifs (ObjectiveHistory) dans la base ?
// Ici, on ajoute les routes pour stocker et récupérer l'historique des objectifs par utilisateur/semestre

// POST /objectives/history : ajouter un snapshot d'objectif
router.post('/history', authenticate, async (req, res, next) => {
	try {
		const { errors, clean } = validate(req.body, {
			userId: { type: 'string', required: true },
			period: { type: 'string', required: true },
			values: { required: true } // accepte tout type, on vérifie ensuite
		});
		if (Object.keys(errors).length) {
			return res.status(400).json({ message: 'Paramètres invalides', errors });
		}
		const { userId, period, values } = clean;
		// Si values est une string JSON, on parse, sinon on garde l'objet
		let jsonValues = values;
		if (typeof values === 'string') {
			try {
				jsonValues = JSON.parse(values);
			} catch {
				// si ce n'est pas du JSON, on garde tel quel
			}
		}
		const obj = await prisma.objectiveHistory.create({
			data: {
				userId,
				period,
				values: jsonValues,
				by: req.user.email,
			}
		});
		res.status(201).json(obj);
	} catch (e) { next(e); }
});

// GET /objectives/history/:userId/:period : récupérer l'historique d'un semestre pour un utilisateur
router.get('/history/:userId/:period', authenticate, async (req, res, next) => {
	try {
		const { userId, period } = req.params;
		const items = await prisma.objectiveHistory.findMany({
			where: { userId, period },
			orderBy: { ts: 'desc' },
		});
		res.json(items);
	} catch (e) { next(e); }
});


router.get('/', authenticate, async (req, res, next) => {
try {
const items = await prisma.objective.findMany({ orderBy: { updatedAt: 'desc' } });
res.json(items);
} catch (e) { next(e); }
});


router.post('/', authenticate, async (req, res, next) => {
	try {
		const { errors, clean } = validate(req.body, {
			userId: { type: 'string', required: true },
			period: { type: 'string', required: true },
			target: { type: 'int', min: 0 },
			achieved: { type: 'int', min: 0 }
		});
		if (Object.keys(errors).length) {
			return res.status(400).json({ message: 'Paramètres invalides', errors });
		}
		const { userId, period, target = 0, achieved = 0 } = clean;
		const obj = await prisma.objective.create({ data: { userId, period, target, achieved } });
		res.status(201).json(obj);
	} catch (e) { next(e); }
});


router.patch('/:id', authenticate, async (req, res, next) => {
	try {
		const { errors, clean } = validate(req.body, {
			period: { type: 'string' },
			target: { type: 'int', min: 0 },
			achieved: { type: 'int', min: 0 }
		});
		if (Object.keys(errors).length) {
			return res.status(400).json({ message: 'Paramètres invalides', errors });
		}
		const { period, target, achieved } = clean;
		const obj = await prisma.objective.update({ where: { id: req.params.id }, data: { period, target, achieved } });
		res.json(obj);
	} catch (e) { next(e); }
});


router.delete('/:id', authenticate, async (req, res, next) => {
try {
await prisma.objective.delete({ where: { id: req.params.id } });
res.status(204).end();
} catch (e) { next(e); }
});


export default router;