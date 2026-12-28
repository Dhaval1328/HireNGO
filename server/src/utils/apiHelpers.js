import mongoose from 'mongoose';

export const CAUSES = [
  'Climate & Environment',
  'Education',
  'Healthcare',
  'Human Rights',
  'Disaster Relief',
  'Tech for Good',
];

export const UN_SDGS = [
  'SDG 1: No Poverty',
  'SDG 3: Good Health and Well-Being',
  'SDG 4: Quality Education',
  'SDG 5: Gender Equality',
  'SDG 6: Clean Water and Sanitation',
  'SDG 8: Decent Work and Economic Growth',
  'SDG 10: Reduced Inequalities',
  'SDG 13: Climate Action',
  'SDG 15: Life on Land',
  'SDG 16: Peace, Justice and Strong Institutions',
  'SDG 17: Partnerships for the Goals',
];

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function requireDb(res) {
  if (!isDbConnected()) {
    res.status(503).json({
      message: 'Database is not connected. Configure MONGODB_URI in server/.env.',
    });
    return false;
  }
  return true;
}

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function parseListParam(raw) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item && item !== 'All');
}

export function buildSdgFilter(rawSdg) {
  const sdgs = parseListParam(rawSdg);
  if (sdgs.length === 0) return null;

  const patterns = sdgs.map((sdg) => {
    // Allow matching either full label ("SDG 4: Quality Education") or short code ("SDG 4")
    const escaped = escapeRegex(sdg);
    return new RegExp(`^${escaped}(\\b|:|$)`, 'i');
  });

  return patterns.length === 1 ? patterns[0] : { $in: patterns };
}

export function buildCityFilter(rawCity) {
  const cities = parseListParam(rawCity);
  if (cities.length === 0) return null;
  if (cities.length === 1) {
    return new RegExp(`^${escapeRegex(cities[0])}$`, 'i');
  }
  return { $in: cities.map((c) => new RegExp(`^${escapeRegex(c)}$`, 'i')) };
}

export async function paginateQuery({
  Model,
  filter,
  sort = { createdAt: -1, _id: -1 },
  page = 1,
  limit = 6,
}) {
  const safeLimit = Math.min(50, Math.max(1, Number.parseInt(String(limit), 10) || 6));
  const requestedPage = Math.max(1, Number.parseInt(String(page), 10) || 1);

  const total = await Model.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.min(requestedPage, totalPages);
  const skip = (safePage - 1) * safeLimit;

  const items = await Model.find(filter)
    .sort(sort)
    .skip(skip)
    .limit(safeLimit)
    .lean();

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
      hasPrev: safePage > 1,
      hasNext: safePage < totalPages,
    },
  };
}
