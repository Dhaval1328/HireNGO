import mongoose from 'mongoose';

const ngoSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    badge: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4,
    },
    accentColor: {
      type: String,
      default: 'bg-emerald-100 text-emerald-800',
    },
    tagline: {
      type: String,
      required: true,
      trim: true,
    },
    mission: {
      type: String,
      required: true,
      trim: true,
    },
    about: {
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
      required: true,
      default: [],
    },
    city: {
      type: String,
      required: true,
      trim: true,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    headquarters: {
      type: String,
      required: true,
      trim: true,
    },
    foundedYear: {
      type: Number,
      required: true,
    },
    teamSize: {
      type: String,
      required: true,
      trim: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    registrationId: {
      type: String,
      trim: true,
      default: '',
    },
    focusAreas: {
      type: [String],
      default: [],
    },
    impactHighlights: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

ngoSchema.index({ cause: 1, city: 1, sdgs: 1 });

export const Ngo = mongoose.model('Ngo', ngoSchema);
