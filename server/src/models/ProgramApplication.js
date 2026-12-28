import mongoose from 'mongoose';

const programApplicationSchema = new mongoose.Schema(
  {
    programType: {
      type: String,
      required: true,
      enum: ['internship', 'fellowship'],
    },
    programId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    programTitle: {
      type: String,
      required: true,
      trim: true,
    },
    organization: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    universityOrRole: {
      type: String,
      trim: true,
      default: '',
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: '',
    },
    statement: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

programApplicationSchema.index(
  { programType: 1, programId: 1, email: 1 },
  { unique: true }
);

export const ProgramApplication = mongoose.model(
  'ProgramApplication',
  programApplicationSchema
);
