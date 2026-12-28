export const CATEGORIES = [
  { id: 'All', label: 'All Causes' },
  { id: 'Climate & Environment', label: 'Climate & Environment' },
  { id: 'Education', label: 'Education' },
  { id: 'Healthcare', label: 'Healthcare' },
  { id: 'Human Rights', label: 'Human Rights' },
  { id: 'Disaster Relief', label: 'Disaster Relief' },
  { id: 'Tech for Good', label: 'Tech for Good' },
];

export const PARTNER_NGOS = [
  {
    name: 'GreenEarth Alliance',
    focus: 'Reforestation & Climate',
    badge: 'GE',
    accent: 'bg-emerald-100 text-emerald-800',
  },
  {
    name: 'MedReach Global',
    focus: 'Rural Healthcare',
    badge: 'MR',
    accent: 'bg-rose-100 text-rose-800',
  },
  {
    name: 'EduSpark Foundation',
    focus: 'STEM & Literacy',
    badge: 'ES',
    accent: 'bg-amber-100 text-amber-800',
  },
  {
    name: 'WaterFirst Aid',
    focus: 'Clean Water Access',
    badge: 'WF',
    accent: 'bg-sky-100 text-sky-800',
  },
  {
    name: 'CivicBridge',
    focus: 'Civic Advocacy',
    badge: 'CB',
    accent: 'bg-indigo-100 text-indigo-800',
  },
  {
    name: 'ShelterHope',
    focus: 'Crisis Response',
    badge: 'SH',
    accent: 'bg-orange-100 text-orange-800',
  },
  {
    name: 'WildCare Trust',
    focus: 'Biodiversity Protection',
    badge: 'WC',
    accent: 'bg-teal-100 text-teal-800',
  },
  {
    name: 'OpenHorizon',
    focus: 'Humanitarian Tech',
    badge: 'OH',
    accent: 'bg-violet-100 text-violet-800',
  },
];

export const DEFAULT_METRICS = {
  ngosJoined: 420,
  jobsPosted: 1850,
  volunteersPlaced: 12400,
};

export const JOB_TYPES = [
  'Full-time',
  'Part-time',
  'Volunteer',
  'Fellowship',
  'Internship',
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

export const DURATION_CATEGORIES = ['1-3 Months', '3-6 Months', '6+ Months'];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];

export const CONTACT_TOPICS = [
  'General Inquiry',
  'NGO Partnership',
  'Job / Internship Support',
  'Fellowship Inquiry',
  'Press & Media',
  'Safety & Compliance',
];

export const CORE_VALUES = [
  {
    title: 'Verified Transparency',
    description:
      'Every non-profit on HireNGO undergoes registration and impact verification so candidates know their effort creates real outcomes.',
    iconName: 'ShieldCheck',
  },
  {
    title: 'Community-Led Impact',
    description:
      'We prioritize local leadership and grassroots organizations, ensuring solutions are shaped by the communities they serve.',
    iconName: 'HeartHandshake',
  },
  {
    title: 'Equitable Access',
    description:
      'From paid fellowships to flexible remote volunteering, we remove geographic and financial barriers to social-sector careers.',
    iconName: 'Globe',
  },
  {
    title: 'Measurable Outcomes',
    description:
      'We track placements, retention, and program capacity built—never vanity metrics—so NGOs can scale sustainably.',
    iconName: 'Compass',
  },
];

export const ADVISORY_BOARD = [
  {
    name: 'Dr. Amara Okafor',
    role: 'Chair of Humanitarian Strategy',
    organization: 'Former Director, Sahel Resilience Initiative',
    initials: 'AO',
    badgeColor: 'bg-brand-100 text-brand-800',
    bio: 'Two decades leading cross-border disaster relief logistics and community-first climate adaptation programs across West Africa.',
  },
  {
    name: 'Rajeshwari Nair',
    role: 'Advisor, Public Education & Equity',
    organization: 'Co-Founder, Bharat Rural Learning Lab',
    initials: 'RN',
    badgeColor: 'bg-amber-100 text-amber-800',
    bio: 'Pioneered low-bandwidth teacher training networks reaching more than 3,500 public schools across South Asia.',
  },
  {
    name: 'Mateo Valenzuela',
    role: 'Advisor, Civic Technology & Governance',
    organization: 'Executive Fellow, OpenCivic Network',
    initials: 'MV',
    badgeColor: 'bg-sky-100 text-sky-800',
    bio: 'Advises non-profits on ethical data infrastructure, open-source civic tooling, and digital privacy protections.',
  },
  {
    name: 'Claire Lindqvist',
    role: 'Advisor, Non-Profit Talent & Ethics',
    organization: 'Partner, Nordic Social Impact Fund',
    initials: 'CL',
    badgeColor: 'bg-rose-100 text-rose-800',
    bio: 'Specializes in sustainable NGO leadership pipelines, fair compensation standards, and safeguarding compliance.',
  },
];
