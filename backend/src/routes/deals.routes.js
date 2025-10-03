// src/routes/deals.routes.js
import { Router } from 'express';
import { prisma } from '../utils/prisma.js';
import { authenticate } from '../middleware/auth.js';
import { computeDiff } from '../utils/diff.js';
import { validate } from '../middleware/validate.js';

const router = Router();

/**
 * GET /deals?search=&status=&limit=&offset=
 * Liste paginée avec recherche
 */
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { search = '', status, limit = 20, offset = 0 } = req.query;

    let where = {
      AND: [
        search
          ? { OR: [{ title: { contains: String(search), mode: 'insensitive' } }] }
          : {},
        status ? { status: String(status) } : {},
      ],
    };
    // Restriction selon le rôle : MANAGER voit tout, USER/BD ne voit que ses deals
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
      where.AND.push({ ownerId: req.user.id });
    }

    const [items, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        skip: Number(offset),
        take: Number(limit),
        include: { owner: { select: { id: true, name: true, email: true } } },
      }),
      prisma.deal.count({ where }),
    ]);

    res.json({ items, total });
  } catch (e) {
    next(e);
  }
});

/**
 * GET /deals/:id
 * Détail d’un deal
 */
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id: req.params.id },
      include: { owner: true, visits: true },
    });
    if (!deal) return res.status(404).json({ message: 'Deal not found' });
    res.json(deal);
  } catch (e) {
    next(e);
  }
});

/**
 * POST /deals
 * Création d’un deal + entrée d’historique
 * body: { title, amount?, status?, ownerId? }
 */
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { errors, clean } = validate(req.body, {
      title: { type: 'string', required: true, minLength: 2, maxLength: 100 },
      secteur: { type: 'string', minLength: 2, maxLength: 50 },
      projets: { type: 'string', minLength: 2, maxLength: 100 },
      amount: { type: 'int', min: 0 },
      status: { type: 'string', required: true },
      ownerId: { type: 'string' }
    });
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Paramètres invalides', errors });
    }
    const { title, amount = 0, status = 'DRAFT', ownerId = null, secteur = '', projets = '' } = clean;
    const deal = await prisma.deal.create({
      data: { title, amount, status, ownerId, secteur, projets },
    });
    // Historique de création
    await prisma.dealHistory.create({
      data: {
        dealId: deal.id,
        changedById: req.user.id,
        diff: { created: { title, amount, status, ownerId } },
      },
    });
    res.status(201).json(deal);
  } catch (e) {
    next(e);
  }
});

/**
 * PATCH /deals/:id
 * Mise à jour + entrée d’historique (diff)
 * body: { title?, amount?, status?, ownerId? }
 */
router.patch('/:id', authenticate, async (req, res, next) => {
  try {
    const { errors, clean } = validate(req.body, {
      title: { type: 'string', minLength: 2, maxLength: 100 },
      secteur: { type: 'string', minLength: 2, maxLength: 50 },
      projets: { type: 'string', minLength: 2, maxLength: 100 },
      amount: { type: 'int', min: 0 },
      status: { type: 'string' },
      ownerId: { type: 'string' }
    });
    if (Object.keys(errors).length) {
      return res.status(400).json({ message: 'Paramètres invalides', errors });
    }
    const allowed = ['title', 'amount', 'status', 'ownerId', 'secteur', 'projets'];
    const existing = await prisma.deal.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: 'Deal not found' });
    const update = {};
    for (const k of allowed) if (k in clean) update[k] = clean[k];
    const diff = computeDiff(existing, { ...existing, ...update }, allowed);
    const updated = await prisma.deal.update({
      where: { id: existing.id },
      data: update,
    });
    if (Object.keys(diff).length) {
      await prisma.dealHistory.create({
        data: { dealId: existing.id, changedById: req.user.id, diff },
      });
    }
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

/**
 * DELETE /deals/:id
 */
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    await prisma.deal.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e) {
    next(e);
  }
});

/**
 * GET /deals/:id/history
 * Historique des modifications
 */
router.get('/:id/history', authenticate, async (req, res, next) => {
  try {
    const items = await prisma.dealHistory.findMany({
      where: { dealId: req.params.id },
      orderBy: { changedAt: 'desc' },
      include: { changedBy: { select: { id: true, name: true, email: true} } },
    });
    res.json(items);
  } catch (e) {
    next(e);
  }
});

export default router;
