import mongoose from 'mongoose';

const aiPlanSchema = new mongoose.Schema(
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
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Goal',
      default: null,
    },
    contextHash: {
      type: String,
      required: true,
      index: true,
    },
    contextSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    summary: {
      type: String,
      required: true,
    },
    riskLevel: {
      type: String,
      enum: ['low', 'moderate', 'high', 'unknown'],
      default: 'unknown',
    },
    observations: {
      type: [String],
      default: [],
    },
    recommendedActions: {
      type: [String],
      default: [],
    },
    deadlineInsight: {
      type: String,
      default: '',
    },
    assumptions: {
      type: [String],
      default: [],
    },
    limitations: {
      type: [String],
      default: [],
    },
    source: {
      type: String,
      enum: ['gemini', 'calculation-engine'],
      default: 'calculation-engine',
    },
    modelUsed: {
      type: String,
      default: '',
    },
    generatedAt: {
      type: Date,
      default: Date.now,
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

aiPlanSchema.index({ userId: 1, seasonId: 1, generatedAt: -1 });

export const AIPlan = mongoose.model('AIPlan', aiPlanSchema);
