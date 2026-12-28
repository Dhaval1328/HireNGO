import express from 'express';
import { Faq } from '../models/Faq.js';
import { requireDb, escapeRegex } from '../utils/apiHelpers.js';

const router = express.Router();

const FAQ_CATEGORIES = [
  'Candidates & Volunteers',
  'Internships & Fellowships',
  'Partner NGOs',
  'Verification & Safety',
];

/**
 * GET /api/faqs
 * List published FAQs with optional category and search query filters.
 */
router.get('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { q = '', category = '' } = req.query;
    const filter = { isPublished: true };

    if (category && category !== 'All') {
      filter.category = String(category);
    }

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [{ question: regex }, { answer: regex }, { category: regex }];
    }

    const faqs = await Faq.find(filter).sort({ order: 1, createdAt: 1 }).lean();

    return res.json({
      faqs,
      categories: FAQ_CATEGORIES,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
