import mongoose from 'mongoose';

const farmSeasonSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FarmerProfile',
      required: true,
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    seasonName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    landAreaAcres: {
      type: Number,
      required: true,
      min: 0.01,
    },
    sowingDate: {
      type: String,
      trim: true,
    },
    expectedHarvestDate: {
      type: String,
      trim: true,
    },
    expectedPaymentDate: {
      type: String,
      trim: true,
    },
    cultivationBudget: {
      type: Number,
      default: 0,
      min: 0,
    },
    estimatedRemainingExpenses: {
      type: Number,
      default: 0,
      min: 0,
    },
    expectedYieldPerAcre: {
      type: Number,
      default: 0,
      min: 0,
    },
    expectedPricePerQuintal: {
      type: Number,
      default: 0,
      min: 0,
    },
    householdExpenses: {
      type: Number,
      default: 0,
      min: 0,
    },
    loanRepayment: {
      type: Number,
      default: 0,
      min: 0,
    },
    emergencyReserve: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['planned', 'active', 'harvested', 'completed'],
      default: 'active',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

farmSeasonSchema.index({ userId: 1, status: 1, createdAt: -1 });

export const FarmSeason = mongoose.model('FarmSeason', farmSeasonSchema);
