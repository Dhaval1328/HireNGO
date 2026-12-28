import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { Job } from './models/Job.js';
import { Ngo } from './models/Ngo.js';
import { Internship } from './models/Internship.js';
import { Fellowship } from './models/Fellowship.js';
import { Faq } from './models/Faq.js';
import { ImpactMetric } from './models/ImpactMetric.js';
import {
  SAMPLE_NGOS,
  SAMPLE_JOBS,
  SAMPLE_INTERNSHIPS,
  SAMPLE_FELLOWSHIPS,
  SAMPLE_FAQS,
} from './seedData.js';

async function seedDatabase() {
  const connected = await connectDB();
  if (!connected) {
    console.error('[Seed] Cannot seed without a valid MongoDB Atlas connection.');
    process.exit(1);
  }

  await Promise.all([
    Ngo.deleteMany({}),
    Job.deleteMany({}),
    Internship.deleteMany({}),
    Fellowship.deleteMany({}),
    Faq.deleteMany({}),
    ImpactMetric.deleteMany({}),
  ]);

  await Promise.all([
    Ngo.insertMany(SAMPLE_NGOS),
    Job.insertMany(SAMPLE_JOBS),
    Internship.insertMany(SAMPLE_INTERNSHIPS),
    Fellowship.insertMany(SAMPLE_FELLOWSHIPS),
    Faq.insertMany(SAMPLE_FAQS),
    ImpactMetric.create({
      ngosJoined: 420,
      jobsPosted: 1850,
      volunteersPlaced: 12400,
    }),
  ]);

  console.log(
    `[Seed] Seeded ${SAMPLE_NGOS.length} NGOs, ${SAMPLE_JOBS.length} jobs, ` +
      `${SAMPLE_INTERNSHIPS.length} internships, ${SAMPLE_FELLOWSHIPS.length} fellowships, ` +
      `and ${SAMPLE_FAQS.length} FAQs.`
  );
  await mongoose.disconnect();
}

seedDatabase().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
