import { z } from 'zod';

export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((i) => ({
        field: i.path.join('.') || 'body',
        message: i.message,
      }));
      return res.status(400).json({
        error: issues[0]?.message || 'Validation failed.',
        details: issues,
      });
    }
    req.body = parsed.data;
    return next();
  };
}

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
      'Password must include uppercase, lowercase, and a number.'
    ),
  phone: z.string().trim().max(30).optional().default(''),
  role: z.enum(['client', 'agent']).optional().default('client'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});

export const createListingSchema = z.object({
  title: z.string().trim().min(3).max(160),
  address: z.string().trim().min(4).max(240),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(40),
  zip: z.string().trim().min(3).max(20),
  neighborhood: z.string().trim().min(2).max(100),
  price: z.coerce.number().min(0).max(500000000),
  status: z.enum(['For Sale', 'For Rent']).default('For Sale'),
  propertyType: z.enum(['Residential', 'Commercial']).default('Residential'),
  beds: z.coerce.number().min(0).max(50).default(0),
  baths: z.coerce.number().min(0).max(50).default(0),
  sqft: z.coerce.number().min(0).max(500000).default(0),
  images: z.array(z.string().trim().min(1)).max(20).optional().default([]),
  videos: z.array(z.string().trim().min(1)).max(5).optional().default([]),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  agentName: z.string().trim().max(120).optional(),
  agentEmail: z.string().trim().email().toLowerCase().optional(),
  mlsSource: z.string().trim().max(80).optional().default('OneKey MLS'),
  description: z.string().trim().max(4000).optional().default(''),
  featured: z.boolean().optional().default(false),
});

export const updateListingSchema = createListingSchema.partial();

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
});

export const inquirySchema = z.object({
  listingId: z.string().trim().max(64).optional(),
  name: z.string().trim().min(1, 'Your name is required.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').toLowerCase(),
  phone: z.string().trim().max(30).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  type: z.enum(['schedule', 'contact', 'join']).optional().default('contact'),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'scheduled', 'closed']),
  assignedAgentEmail: z.string().trim().email().toLowerCase().optional(),
});

export const paymentIntentSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(120),
  email: z.string().trim().email('Valid email is required.').toLowerCase(),
  amount: z.coerce.number().min(1, 'Amount must be at least $1.').max(10000000),
  method: z.enum(['card', 'ach']).default('card'),
  reference: z.string().trim().max(200).optional().default(''),
  listingId: z.string().trim().max(64).optional().default(''),
});

export const analyticsEventSchema = z.object({
  event: z.string().trim().min(1).max(80),
  path: z.string().trim().max(300).optional().default('/'),
  listingId: z.string().trim().max(64).optional().default(''),
  sessionId: z.string().trim().max(100).optional().default(''),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional().default({}),
});
