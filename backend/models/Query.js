/**
 * models/Query.js — Mongoose schema for storing user queries & results
 */

const mongoose = require('mongoose');

const QuerySchema = new mongoose.Schema(
  {
    // User (optional — when authenticated)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },

    // User Inputs
    city: { type: String, required: true, trim: true },
    monthlyConsumption: { type: Number, required: true }, // kWh
    budget: { type: Number, required: true },             // INR
    propertyType: {
      type: String,
      enum: ['residential', 'commercial'],
      default: 'residential',
    },

    // Fetched Environmental Data
    solarIrradiance: { type: Number }, // kWh/m²/day
    windSpeed: { type: Number },       // m/s
    latitude: { type: Number },
    longitude: { type: Number },

    // Recommendation Output
    recommendation: {
      type: String,
      enum: ['Solar', 'Wind', 'Hybrid'],
    },
    confidence: { type: Number }, // 0–100%

    // Cost & Savings
    requiredKW: { type: Number },
    installationCost: { type: Number },
    monthlyBill: { type: Number },
    monthlySavings: { type: Number },
    yearlySavings: { type: Number },
    paybackPeriod: { type: Number }, // years

    // Comparison breakdown
    solarCost: { type: Number },
    windCost: { type: Number },
    hybridCost: { type: Number },
    solarSavings: { type: Number },
    windSavings: { type: Number },
    hybridSavings: { type: Number },
    solarPayback: { type: Number },
    windPayback: { type: Number },
    hybridPayback: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Query', QuerySchema);
