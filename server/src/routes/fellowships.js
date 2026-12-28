import express from 'express';
import mongoose from 'mongoose';
import { Fellowship } from '../models/Fellowship.js';
import { ProgramApplication } from '../models/ProgramApplication.js';
import {
  CAUSES,
  UN_SDGS,
  requireDb,
  escapeRegex,
  parseListParam,
  buildSdgFilter,
  buildCityFilter,
  paginateQuery,
} from '../utils/apiHelpers.js';

const router = express.Router();

/**
 * GET /api/fellowships
 * List, filter (q, cause, city, workMode, sdg), and paginate fellowships.
 */
router.get('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const {
      q = '',
      cause = '',
      city = '',
      workMode = '',
      sdg = '',
      page = '1',
      limit = '6',
    } = req.query;

    const filter = { isActive: true };

    const causes = parseListParam(cause);
    if (causes.length === 1) {
      filter.cause = causes[0];
    } else if (causes.length > 1) {
      filter.cause = { $in: causes };
    }

    const cityFilter = buildCityFilter(city);
    if (cityFilter) filter.city = cityFilter;

    if (workMode && workMode !== 'All') {
      filter.workMode = String(workMode);
    }

    const sdgFilter = buildSdgFilter(sdg);
    if (sdgFilter) filter.sdgs = sdgFilter;

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { title: regex },
        { organization: regex },
        { cohort: regex },
        { city: regex },
        { cause: regex },
        { sdgs: regex },
        { summary: regex },
        { description: regex },
      ];
    }

    const [{ items: fellowships, pagination }, distinctCities, distinctSdgs] =
      await Promise.all([
        paginateQuery({ Model: Fellowship, filter, page, limit }),
        Fellowship.distinct('city', { isActive: true }),
        Fellowship.distinct('sdgs', { isActive: true }),
      ]);

    const sortedCities = distinctCities.filter(Boolean).sort((a, b) => a.localeCompare(b));
    const availableSdgs =
      distinctSdgs.filter(Boolean).length > 0
        ? distinctSdgs.filter(Boolean).sort((a, b) => a.localeCompare(b))
        : UN_SDGS;

    return res.json({
      fellowships,
      pagination,
      filters: {
        causes: CAUSES,
        cities: sortedCities,
        sdgs: availableSdgs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/fellowships/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid fellowship ID format.' });
    }

    const fellowship = await Fellowship.findById(id).lean();
    if (!fellowship) {
      return res.status(404).json({ message: 'Fellowship not found.' });
    }

    return res.json({ fellowship });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/fellowships/:id/apply
 */
router.post('/:id/apply', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid fellowship ID format.' });
    }

    const fellowship = await Fellowship.findById(id).lean();
    if (!fellowship) {
      return res.status(404).json({ message: 'Fellowship not found.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const universityOrRole = String(req.body?.universityOrRole || '').trim();
    const portfolioUrl = String(req.body?.portfolioUrl || '').trim();
    const statement = String(req.body?.statement || '').trim();

    if (!fullName || !email || !statement) {
      return res.status(400).json({
        message: 'Full name, email, and personal statement are required.',
      });
    }

    const existing = await ProgramApplication.findOne({
      programType: 'fellowship',
      programId: id,
      email,
    }).lean();

    if (existing) {
      return res.status(409).json({
        message: 'You have already applied to this fellowship with this email.',
      });
    }

    const application = await ProgramApplication.create({
      programType: 'fellowship',
      programId: id,
      programTitle: fellowship.title,
      organization: fellowship.organization,
      fullName,
      email,
      universityOrRole,
      portfolioUrl,
      statement,
    });

    return res.status(201).json({
      message: `Your application for ${fellowship.title} (${fellowship.cohort}) has been submitted.`,
      applicationId: application._id,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

export default router;
