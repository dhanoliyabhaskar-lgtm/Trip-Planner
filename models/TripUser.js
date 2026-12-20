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

const tripUserSchema = new mongoose.Schema(
  {
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    mobileHash: { type: String, unique: true, sparse: true, index: true },
    mobileEncrypted: { type: String, default: '' },
    mobileMasked: { type: String, default: '' },
    emailEncrypted: { type: String, default: '' },
    emailMasked: { type: String, default: '' },
    homeCity: { type: String, trim: true, default: '' },
    preferences: {
      theme: { type: String, enum: ['daylight', 'cosmic'], default: 'daylight' },
      saveTripsToDb: { type: Boolean, default: true },
      strictBudgetCap: { type: Boolean, default: true },
      twoFactorEnabled: { type: Boolean, default: true },
      travelStyle: { type: String, default: 'Balanced Explorer' },
    },
    privacy: {
      consentAccepted: { type: Boolean, default: false },
      consentTimestamp: { type: Date, default: null },
      consentVersion: { type: String, default: 'v1-aes256gcm' },
    },
    savedTrips: { type: [savedTripSchema], default: [] },
    lastActiveAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    collection: 'tripusers',
  }
);

module.exports = mongoose.model('TripUser', tripUserSchema);
