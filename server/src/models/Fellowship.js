import mongoose from 'mongoose';

const fellowshipSchema = new mongoose.Schema(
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
    cohort: {
      type: String,
      required: true,
      trim: true,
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
      default: 'Hybrid',
    },
    duration: {
      type: String,
      required: true,
      trim: true,
    },
    stipend: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    eligibility: {
      type: [String],
      default: [],
    },
    benefits: {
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

fellowshipSchema.index({ cause: 1, city: 1, sdgs: 1, isActive: 1 });

export const Fellowship = mongoose.model('Fellowship', fellowshipSchema);
