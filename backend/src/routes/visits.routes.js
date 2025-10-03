// src/routes/visits.routes.js
import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';


const router = Router();


router.get('/', authenticate, async (req, res, next) => {
try {
let where = {};
// MANAGER et ADMIN voient tout, USER/BD ne voit que ses visites
if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
	where.userId = req.user.id;
}
const items = await prisma.visit.findMany({ where, orderBy: { date: 'asc' } });
res.json(items);
} catch (e) { next(e); }
});


router.post('/', authenticate, async (req, res, next) => {
	try {
		const { errors, clean } = validate(req.body, {
			dealId: { type: 'string', required: true },
			date: { type: 'string', required: true },
			notes: { type: 'string', maxLength: 500 },
			status: { type: 'string', required: true },
			userId: { type: 'string' }
		});
		if (Object.keys(errors).length) {
			return res.status(400).json({ message: 'Paramètres invalides', errors });
		}
		const { dealId, date, notes = '', status = 'PLANNED', userId = null } = clean;
		const visit = await prisma.visit.create({ data: { dealId, date: new Date(date), notes, status, userId } });
		res.status(201).json(visit);
	} catch (e) { next(e); }
});


router.patch('/:id', authenticate, async (req, res, next) => {
	try {
		const { errors, clean } = validate(req.body, {
			date: { type: 'string' },
			notes: { type: 'string', maxLength: 500 },
			status: { type: 'string' }
		});
		if (Object.keys(errors).length) {
			return res.status(400).json({ message: 'Paramètres invalides', errors });
		}
		const { date, notes, status } = clean;
		const visit = await prisma.visit.update({ where: { id: req.params.id }, data: { date: date ? new Date(date) : undefined, notes, status } });
		res.json(visit);
	} catch (e) { next(e); }
});


router.delete('/:id', authenticate, async (req, res, next) => {
try {
await prisma.visit.delete({ where: { id: req.params.id } });
res.status(204).end();
} catch (e) { next(e); }
});


export default router;