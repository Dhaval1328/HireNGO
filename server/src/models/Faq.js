import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      enum: [
        'Candidates & Volunteers',
        'Internships & Fellowships',
        'Partner NGOs',
        'Verification & Safety',
      ],
    },
    order: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

faqSchema.index({ category: 1, order: 1 });

export const Faq = mongoose.model('Faq', faqSchema);
