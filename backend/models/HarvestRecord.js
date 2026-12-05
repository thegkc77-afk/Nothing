import mongoose from 'mongoose';

const harvestRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    seasonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FarmSeason',
      required: true,
      index: true,
    },
    seasonLabel: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    cropName: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    actualYield: {
      type: Number,
      required: true,
      min: 0,
    },
    soldQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    actualSellingPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    actualSellingExpenses: {
      type: Number,
      default: 0,
      min: 0,
    },
    saleDate: {
      type: String,
      trim: true,
    },
    paymentReceived: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentDate: {
      type: String,
      trim: true,
    },
    actualGoalContribution: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedGoalTitle: {
      type: String,
      trim: true,
      maxlength: 140,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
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

harvestRecordSchema.index({ userId: 1, seasonId: 1, createdAt: -1 });

export const HarvestRecord = mongoose.model('HarvestRecord', harvestRecordSchema);
