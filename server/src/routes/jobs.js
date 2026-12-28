import express from 'express';
import mongoose from 'mongoose';
import { Job } from '../models/Job.js';
import { Application } from '../models/Application.js';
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

const JOB_TYPES = ['Full-time', 'Part-time', 'Volunteer', 'Fellowship', 'Internship'];

/**
 * GET /api/jobs
 * List, filter (q, cause, city, jobType, sdg), sort, and paginate active jobs.
 */
router.get('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const {
      q = '',
      cause = '',
      city = '',
      jobType = '',
      sdg = '',
      sort = 'newest',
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

    const jobTypes = parseListParam(jobType);
    if (jobTypes.length === 1) {
      filter.jobType = jobTypes[0];
    } else if (jobTypes.length > 1) {
      filter.jobType = { $in: jobTypes };
    }

    const sdgFilter = buildSdgFilter(sdg);
    if (sdgFilter) filter.sdgs = sdgFilter;

    const trimmedQuery = String(q).trim();
    if (trimmedQuery) {
      const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
      filter.$or = [
        { title: regex },
        { organization: regex },
        { city: regex },
        { location: regex },
        { cause: regex },
        { sdgs: regex },
        { summary: regex },
        { description: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1, _id: -1 },
      oldest: { createdAt: 1, _id: 1 },
      title: { title: 1, _id: 1 },
    };
    const sortOrder = sortMap[String(sort)] || sortMap.newest;

    const [{ items: jobs, pagination }, distinctCities, distinctSdgs] = await Promise.all([
      paginateQuery({ Model: Job, filter, sort: sortOrder, page, limit }),
      Job.distinct('city', { isActive: true }),
      Job.distinct('sdgs', { isActive: true }),
    ]);

    const sortedCities = distinctCities.filter(Boolean).sort((a, b) => a.localeCompare(b));
    const availableSdgs =
      distinctSdgs.filter(Boolean).length > 0
        ? distinctSdgs.filter(Boolean).sort((a, b) => a.localeCompare(b))
        : UN_SDGS;

    return res.json({
      jobs,
      pagination,
      filters: {
        causes: CAUSES,
        cities: sortedCities,
        jobTypes: JOB_TYPES,
        sdgs: availableSdgs,
      },
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * GET /api/jobs/:id
 * Fetch full details for a single job posting.
 */
router.get('/:id', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid job ID format.' });
    }

    const job = await Job.findById(id).lean();
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found.' });
    }

    return res.json({ job });
  } catch (error) {
    return next(error);
  }
});

/**
 * POST /api/jobs
 * Create a new NGO job posting in MongoDB.
 */
router.post('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const created = await Job.create(req.body);
    return res.status(201).json({ job: created });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
});

/**
 * POST /api/jobs/:id/apply
 * Submit an application for a specific job posting.
 */
router.post('/:id/apply', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid job ID format.' });
    }

    const job = await Job.findById(id).lean();
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found.' });
    }

    const fullName = String(req.body?.fullName || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const phone = String(req.body?.phone || '').trim();
    const portfolioUrl = String(req.body?.portfolioUrl || '').trim();
    const coverNote = String(req.body?.coverNote || '').trim();

    if (!fullName || !email || !coverNote) {
      return res.status(400).json({
        message: 'Full name, email, and cover note are required.',
      });
    }

    const existing = await Application.findOne({ job: id, email }).lean();
    if (existing) {
      return res.status(409).json({
        message: 'You have already submitted an application for this role with this email.',
      });
    }

    const application = await Application.create({
      job: id,
      fullName,
      email,
      phone,
      portfolioUrl,
      coverNote,
    });

    return res.status(201).json({
      message: `Your application for ${job.title} at ${job.organization} has been submitted.`,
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
