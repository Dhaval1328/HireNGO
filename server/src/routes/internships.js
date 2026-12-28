import express from 'express';
import mongoose from 'mongoose';
import { Internship } from '../models/Internship.js';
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

const DURATION_CATEGORIES = ['1-3 Months', '3-6 Months', '6+ Months'];

/**
 * GET /api/internships
 * Supports q, credit ('true'|'false'), stipend ('paid'|'unpaid'), duration,
 * workMode, cause, city, sdg, sort, page, and limit.
 */
router.get('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const {
      q = '',
      credit = '',
      stipend = '',
      duration = '',
      workMode = '',
      cause = '',
      city = '',
      sdg = '',
      sort = 'newest',
      page = '1',
      limit = '6',
    } = req.query;

    const filter = { isActive: true };

    const normalizedCredit = String(credit).trim().toLowerCase();
    if (normalizedCredit === 'true' || normalizedCredit === 'credit') {
      filter.academicCredit = true;
    } else if (normalizedCredit === 'false' || normalizedCredit === 'none') {
      filter.academicCredit = false;
    }

    const normalizedStipend = String(stipend).trim().toLowerCase();
    if (normalizedStipend === 'paid') {
      filter.isPaid = true;
    } else if (normalizedStipend === 'unpaid') {
      filter.isPaid = false;
    }

    const durations = parseListParam(duration);
    if (durations.length === 1) {
      filter.durationCategory = durations[0];
    } else if (durations.length > 1) {
      filter.durationCategory = { $in: durations };
    }

    if (workMode && workMode !== 'All') {
      filter.workMode = String(workMode);
    }

    const causes = parseListParam(cause);
    if (causes.length === 1) {
      filter.cause = causes[0];
    } else if (causes.length > 1) {
      filter.cause = { $in: causes };
    }

    const cityFilter = buildCityFilter(city);
    if (cityFilter) filter.city = cityFilter;

    const sdgFilter = buildSdgFilter(sdg);
    if (sdgFilter) filter.sdgs = sdgFilter;

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { title: regex },
        { organization: regex },
        { city: regex },
        { cause: regex },
        { sdgs: regex },
        { summary: regex },
        { skills: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1, _id: -1 },
      stipend_desc: { stipendAmount: -1, createdAt: -1 },
      duration_asc: { durationMonths: 1, createdAt: -1 },
    };
    const sortOrder = sortMap[String(sort)] || sortMap.newest;

    const [{ items: internships, pagination }, distinctCities, distinctSdgs] =
      await Promise.all([
        paginateQuery({ Model: Internship, filter, sort: sortOrder, page, limit }),
        Internship.distinct('city', { isActive: true }),
        Internship.distinct('sdgs', { isActive: true }),
      ]);

    const sortedCities = distinctCities.filter(Boolean).sort((a, b) => a.localeCompare(b));
    const availableSdgs =
      distinctSdgs.filter(Boolean).length > 0
        ? distinctSdgs.filter(Boolean).sort((a, b) => a.localeCompare(b))
        : UN_SDGS;

    return res.json({
      internships,
      pagination,
      filters: {
        causes: CAUSES,
        cities: sortedCities,
        durations: DURATION_CATEGORIES,
        sdgs: availableSdgs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/internships/:id
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid internship ID format.' });
    }

    const internship = await Internship.findById(id).lean();
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }

    return res.json({ internship });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/internships/:id/apply
 */
router.post('/:id/apply', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid internship ID format.' });
    }

    const internship = await Internship.findById(id).lean();
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const universityOrRole = String(req.body?.universityOrRole || '').trim();
    const portfolioUrl = String(req.body?.portfolioUrl || '').trim();
    const statement = String(req.body?.statement || '').trim();

    if (!fullName || !email || !statement) {
      return res.status(400).json({
        message: 'Full name, email, and motivation statement are required.',
      });
    }

    const existing = await ProgramApplication.findOne({
      programType: 'internship',
      programId: id,
      email,
    }).lean();

    if (existing) {
      return res.status(409).json({
        message: 'You have already applied to this internship with this email.',
      });
    }

    const application = await ProgramApplication.create({
      programType: 'internship',
      programId: id,
      programTitle: internship.title,
      organization: internship.organization,
      fullName,
      email,
      universityOrRole,
      portfolioUrl,
      statement,
    });

    return res.status(201).json({
      message: `Your application for ${internship.title} at ${internship.organization} has been submitted.`,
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
