import express from 'express';
import mongoose from 'mongoose';
import { Ngo } from '../models/Ngo.js';
import { Job } from '../models/Job.js';
import { Internship } from '../models/Internship.js';
import { Fellowship } from '../models/Fellowship.js';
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
 * GET /api/ngos
 * List, filter (q, cause, city, sdg, verified), and paginate NGOs.
 */
router.get('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const {
      q = '',
      cause = '',
      city = '',
      sdg = '',
      verified = '',
      page = '1',
      limit = '9',
    } = req.query;

    const filter = {};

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

    if (verified === 'true') {
      filter.verified = true;
    }

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { name: regex },
        { tagline: regex },
        { mission: regex },
        { city: regex },
        { country: regex },
        { cause: regex },
        { sdgs: regex },
        { focusAreas: regex },
      ];
    }

    const [{ items: ngos, pagination }, distinctCities, distinctSdgs] = await Promise.all([
      paginateQuery({
        Model: Ngo,
        filter,
        sort: { name: 1, _id: 1 },
        page,
        limit,
      }),
      Ngo.distinct('city'),
      Ngo.distinct('sdgs'),
    ]);

    const sortedCities = distinctCities.filter(Boolean).sort((a, b) => a.localeCompare(b));
    const availableSdgs =
      distinctSdgs.filter(Boolean).length > 0
        ? distinctSdgs.filter(Boolean).sort((a, b) => a.localeCompare(b))
        : UN_SDGS;

    return res.json({
      ngos,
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
 * GET /api/ngos/:idOrSlug
 * Fetch a single NGO profile by ObjectId or slug, plus its active openings.
 */
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { idOrSlug } = req.params;
    const query = mongoose.isValidObjectId(idOrSlug)
      ? { _id: idOrSlug }
      : { slug: String(idOrSlug).toLowerCase().trim() };

    const ngo = await Ngo.findOne(query).lean();
    if (!ngo) {
      return res.status(404).json({ message: 'NGO profile not found.' });
    }

    const orgRegex = new RegExp(`^${escapeRegex(ngo.name)}$`, 'i');

    const [jobs, internships, fellowships] = await Promise.all([
      Job.find({ organization: orgRegex, isActive: true })
        .sort({ createdAt: -1 })
        .lean(),
      Internship.find({
        $or: [{ ngoSlug: ngo.slug }, { organization: orgRegex }],
        isActive: true,
      })
        .sort({ createdAt: -1 })
        .lean(),
      Fellowship.find({
        $or: [{ ngoSlug: ngo.slug }, { organization: orgRegex }],
        isActive: true,
      })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.json({
      ngo,
      openings: {
        jobs,
        internships,
        fellowships,
      },
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
