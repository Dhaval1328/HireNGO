import express from 'express';
import { ContactMessage } from '../models/ContactMessage.js';
import { requireDb } from '../utils/apiHelpers.js';

const router = express.Router();

const ALLOWED_TOPICS = [
  'General Inquiry',
  'NGO Partnership',
  'Job / Internship Support',
  'Fellowship Inquiry',
  'Press & Media',
  'Safety & Compliance',
];

function validateContactPayload(body) {
  const errors = {};
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim().toLowerCase();
  const topic = String(body?.topic || '').trim();
  const organization = String(body?.organization || '').trim();
  const subject = String(body?.subject || '').trim();
  const message = String(body?.message || '').trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Full name must be between 2 and 100 characters.';
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!ALLOWED_TOPICS.includes(topic)) {
    errors.topic = 'Please select a valid inquiry topic.';
  }

  if (organization.length > 120) {
    errors.organization = 'Organization name cannot exceed 120 characters.';
  }

  if (subject.length < 3 || subject.length > 160) {
    errors.subject = 'Subject must be between 3 and 160 characters.';
  }

  if (message.length < 15 || message.length > 3000) {
    errors.message = 'Message must be between 15 and 3000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, topic, organization, subject, message },
  };
}

/**
 * POST /api/contact
 * Validate and persist contact form submissions in MongoDB.
 */
router.post('/', async (req, res, next) => {
  try {
    if (!requireDb(res)) return undefined;

    const { isValid, errors, sanitized } = validateContactPayload(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: 'Please correct the highlighted fields and try again.',
        errors,
      });
    }

    const saved = await ContactMessage.create(sanitized);

    return res.status(201).json({
      message:
        'Thank you for reaching out! Our team has logged your message and will reply within 2 business days.',
      contactId: saved._id,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const fieldErrors = {};
      Object.entries(error.errors || {}).forEach(([key, err]) => {
        fieldErrors[key] = err.message;
      });
      return res.status(400).json({
        message: 'Validation failed. Please review your entries.',
        errors: fieldErrors,
      });
    }
    return next(error);
  }
});

export default router;
