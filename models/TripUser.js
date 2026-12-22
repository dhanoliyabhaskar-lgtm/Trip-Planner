const mongoose = require('mongoose');

const savedTripSchema = new mongoose.Schema(
  {
    tripId: { type: String, required: true },
    fromKey: { type: String, default: '' },
    fromName: { type: String, required: true },
    toKey: { type: String, default: '' },
    toName: { type: String, required: true },
    days: { type: Number, default: 3 },
    travelers: { type: Number, default: 2 },
    budgetCap: { type: Number, default: 15000 },
    estimatedTotal: { type: Number, default: 12000 },
    dateRangeText: { type: String, default: '' },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    selectedTransport: { type: String, default: '' },
    selectedHotel: { type: String, default: '' },
    summary: { type: String, default: '' },
    fullDetails: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { _id: false, timestamps: true }
);

const paymentHistorySchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true },
    paymentIdMasked: { type: String, default: '' },
    planCode: { type: String, default: 'pro_monthly' },
    amountInr: { type: Number, required: true },
    gateway: { type: String, default: 'sandbox' },
    method: { type: String, default: '' },
    paidAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true },
    category: { type: String, default: 'Booking Help' },
    tripRef: { type: String, default: 'general' },
    tripLabel: { type: String, default: 'General Inquiry / Current Plan' },
    subject: { type: String, required: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 1200 },
    status: { type: String, default: 'Open' },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const savedPlanSchema = new mongoose.Schema(
  {
    planKey: { type: String, required: true },
    name: { type: String, default: '' },
    fromKey: { type: String, default: '' },
    destKey: { type: String, default: '' },
    days: { type: Number, default: 4 },
    travelers: { type: Number, default: 2 },
    duration: { type: String, default: '' },
    transport: { type: String, default: '' },
    stay: { type: String, default: '' },
    places: { type: String, default: '' },
    budgetValue: { type: Number, default: 15000 },
    budgetCap: { type: Number, default: 15000 },
    img: { type: String, default: '' },
    tags: { type: [String], default: [] },
    fullDetails: { type: mongoose.Schema.Types.Mixed, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const tripUserSchema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    mobileHash: { type: String, unique: true, sparse: true, index: true },
    passwordHash: { type: String, required: true },
    mobileEncrypted: { type: String, default: '' },
    mobileMasked: { type: String, default: '' },
    emailEncrypted: { type: String, default: '' },
    emailMasked: { type: String, default: '' },
    homeCity: { type: String, trim: true, default: '' },
    preferences: {
      theme: { type: String, enum: ['daylight', 'cosmic'], default: 'daylight' },
      saveTripsToDb: { type: Boolean, default: true },
      travelStyle: { type: String, default: 'Balanced Explorer' },
      agentPreferences: {
        transportModes: { type: [String], default: ['Train', 'Flight'] },
        priority: { type: String, default: 'Cheapest' },
        hotelMinStars: { type: String, default: '3 Star & above (Recommended)' },
        nearCityCenter: { type: Boolean, default: true },
        stayTypes: { type: [String], default: ['Hotel', 'Homestay'] },
        pace: { type: String, default: 'Balanced' },
        interests: { type: [String], default: ['Nature', 'Adventure', 'Food'] },
      },
    },
    privacy: {
      consentAccepted: { type: Boolean, default: false },
      consentTimestamp: { type: Date, default: null },
      consentVersion: { type: String, default: 'v1-aes256gcm' },
    },
    aiConfig: {
      provider: { type: String, trim: true, default: 'auto' },
      model: { type: String, trim: true, default: '' },
      baseUrl: { type: String, trim: true, default: '' },
      apiKeyEncrypted: { type: String, default: '' },
      apiKeyMasked: { type: String, default: '' },
    },
    subscription: {
      plan: { type: String, enum: ['free', 'pro'], default: 'free' },
      planLabel: { type: String, default: 'Explorer (Free)' },
      billingCycle: { type: String, enum: ['none', 'monthly', 'yearly'], default: 'none' },
      gateway: { type: String, default: '' },
      status: { type: String, enum: ['inactive', 'active'], default: 'inactive' },
      lastOrderId: { type: String, default: '' },
      lastPaymentIdMasked: { type: String, default: '' },
      amountPaidInr: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
      activatedAt: { type: Date, default: null },
      expiresAt: { type: Date, default: null },
      paymentHistory: { type: [paymentHistorySchema], default: [] },
    },
    savedTrips: { type: [savedTripSchema], default: [] },
    savedPlans: { type: [savedPlanSchema], default: [] },
    supportTickets: { type: [supportTicketSchema], default: [] },
    lastActiveAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: 'tripusers',
  }
);

module.exports = mongoose.model('TripUser', tripUserSchema);
