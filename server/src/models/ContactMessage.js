import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please enter your full name.'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters.'],
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Please enter your email address.'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'],
    },
    topic: {
      type: String,
      required: [true, 'Please choose a topic.'],
      enum: {
        values: [
          'General Inquiry',
          'NGO Partnership',
          'Job / Internship Support',
          'Fellowship Inquiry',
          'Press & Media',
          'Safety & Compliance',
        ],
        message: 'Selected topic is not valid.',
      },
    },
    organization: {
      type: String,
      trim: true,
      maxlength: [120, 'Organization name cannot exceed 120 characters.'],
      default: '',
    },
    subject: {
      type: String,
      required: [true, 'Please enter a subject.'],
      trim: true,
      minlength: [3, 'Subject must be at least 3 characters.'],
      maxlength: [160, 'Subject cannot exceed 160 characters.'],
    },
    message: {
      type: String,
      required: [true, 'Please enter your message.'],
      trim: true,
      minlength: [15, 'Message must be at least 15 characters.'],
      maxlength: [3000, 'Message cannot exceed 3000 characters.'],
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'resolved'],
      default: 'new',
    },
  },
  { timestamps: true }
);

export const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);
