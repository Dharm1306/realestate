import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true, default: '' },
    role: { type: String, enum: ['client', 'agent', 'admin'], default: 'client' },
    savedListings: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Listing' }],
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);

const agentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: '+1 212 994 9965' },
    title: { type: String, default: 'Licensed Real Estate Salesperson' },
    markets: [{ type: String }],
    bio: { type: String, default: '' },
    image: { type: String, default: '/assets/agents/1.jpg' },
    transactionsCount: { type: Number, default: 0 },
    rating: { type: Number, default: 5 },
    featured: { type: Boolean, default: false },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Agent = mongoose.model('Agent', agentSchema);

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    zip: { type: String, required: true, trim: true },
    neighborhood: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0, index: true },
    status: { type: String, enum: ['For Sale', 'For Rent'], default: 'For Sale', index: true },
    propertyType: {
      type: String,
      enum: ['Residential', 'Commercial'],
      default: 'Residential',
      index: true,
    },
    beds: { type: Number, default: 0, min: 0 },
    baths: { type: Number, default: 0, min: 0 },
    sqft: { type: Number, default: 0, min: 0 },
    images: [{ type: String }],
    videos: [{ type: String }],
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    agentName: { type: String, default: 'FIND Certified Agent' },
    agentEmail: { type: String, default: 'hello@findrealestate.com', lowercase: true, trim: true },
    mlsSource: { type: String, default: 'OneKey MLS' },
    description: { type: String, default: '' },
    amenities: [{ type: String }],
    yearBuilt: { type: Number },
    propertyTax: { type: Number },
    hoaFee: { type: Number },
    lotSize: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

listingSchema.index({ status: 1, propertyType: 1, neighborhood: 1, price: 1 });

export const Listing = mongoose.model('Listing', listingSchema);

const testimonialSchema = new mongoose.Schema(
  {
    quote: { type: String, required: true },
    author: { type: String, required: true, trim: true },
    agent: { type: String, default: '' },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    image: { type: String, default: '/assets/testimonials/1.jpg' },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Testimonial = mongoose.model('Testimonial', testimonialSchema);

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    date: { type: String, required: true },
    excerpt: { type: String, required: true },
    content: { type: String, default: '' },
    image: { type: String, default: '' },
    category: { type: String, default: 'Market Insights' },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const BlogPost = mongoose.model('BlogPost', blogPostSchema);

const neighborhoodSchema = new mongoose.Schema(
  {
    region: { type: String, required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    medianPrice: { type: String, default: '' },
    highlights: [{ type: String }],
  },
  { timestamps: true }
);

export const Neighborhood = mongoose.model('Neighborhood', neighborhoodSchema);

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: ['active', 'unsubscribed'], default: 'active' },
  },
  { timestamps: true }
);

export const Newsletter = mongoose.model('Newsletter', newsletterSchema);

const inquirySchema = new mongoose.Schema(
  {
    listingId: { type: String },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    message: { type: String, trim: true },
    type: { type: String, enum: ['schedule', 'contact', 'join'], default: 'schedule' },
    status: {
      type: String,
      enum: ['new', 'contacted', 'scheduled', 'closed'],
      default: 'new',
      index: true,
    },
    assignedAgentEmail: { type: String, lowercase: true, trim: true },
  },
  { timestamps: true }
);

export const Inquiry = mongoose.model('Inquiry', inquirySchema);

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
    provider: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    resourceType: { type: String, enum: ['image', 'video'], required: true },
    mimeType: { type: String, required: true },
    bytes: { type: Number, default: 0 },
    originalName: { type: String, default: '' },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    listingId: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    reference: { type: String, default: '' },
    method: { type: String, enum: ['card', 'ach'], default: 'card' },
    baseAmount: { type: Number, required: true, min: 1 },
    feeAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'usd' },
    provider: { type: String, enum: ['stripe', 'simulated'], default: 'simulated' },
    providerIntentId: { type: String, index: true },
    status: {
      type: String,
      enum: ['pending', 'succeeded', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);

const webhookEventSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true },
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);

const analyticsEventSchema = new mongoose.Schema(
  {
    event: { type: String, required: true, index: true },
    path: { type: String, default: '/' },
    listingId: { type: String, default: '' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sessionId: { type: String, default: '' },
  },
  { timestamps: true }
);

analyticsEventSchema.index({ createdAt: -1, event: 1 });

export const AnalyticsEvent = mongoose.model('AnalyticsEvent', analyticsEventSchema);
