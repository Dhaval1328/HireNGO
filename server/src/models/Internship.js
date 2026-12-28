import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    organization: {
      type: String,
      required: true,
      trim: true,
    },
    ngoSlug: {
      type: String,
      trim: true,
      default: '',
    },
    cause: {
      type: String,
      required: true,
      trim: true,
      enum: [
        'Climate & Environment',
        'Education',
        'Healthcare',
        'Human Rights',
        'Disaster Relief',
        'Tech for Good',
      ],
    },
    sdgs: {
      type: [String],
      default: [],
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Remote',
    },
    academicCredit: {
      type: Boolean,
      required: true,
      default: false,
    },
    isPaid: {
      type: Boolean,
      required: true,
      default: true,
    },
    stipendAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    stipendDisplay: {
      type: String,
      required: true,
      trim: true,
    },
    durationMonths: {
      type: Number,
      required: true,
      min: 1,
    },
    durationCategory: {
      type: String,
      required: true,
      enum: ['1-3 Months', '3-6 Months', '6+ Months'],
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

internshipSchema.index({
  academicCredit: 1,
  isPaid: 1,
  durationCategory: 1,
  cause: 1,
  sdgs: 1,
  isActive: 1,
});

export const Internship = mongoose.model('Internship', internshipSchema);
