// src/routes/stats.routes.js
import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';


const router = Router();


router.get('/badges', authenticate, async (req, res, next) => {
try {
const now = new Date();
const soon = new Date();
soon.setDate(now.getDate() + 7);


const [openDeals, upcomingVisits, overdueVisits] = await Promise.all([
prisma.deal.count({ where: { status: 'OPEN' } }),
prisma.visit.count({ where: { status: 'PLANNED', date: { gte: now, lte: soon } } }),
prisma.visit.count({ where: { status: 'PLANNED', date: { lt: now } } })
]);


res.json({ deals: openDeals, visits: upcomingVisits + overdueVisits });
} catch (e) { next(e); }
});


export default router;