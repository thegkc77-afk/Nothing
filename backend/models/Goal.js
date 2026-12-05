import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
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
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    category: {
      type: String,
      enum: ['education', 'home', 'loan', 'family-savings', 'equipment', 'custom'],
      default: 'education',
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    actualSavings: {
      type: Number,
      default: 0,
      min: 0,
    },
    deadline: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 400,
    },
    isPrimary: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
    },
    completedAt: {
      type: Date,
      default: null,
    },
    appliedSavingsMutationIds: {
      type: [String],
      default: [],
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.appliedSavingsMutationIds;
        delete ret.__v;
        return ret;
      },
    },
  }
);

goalSchema.index({ userId: 1, seasonId: 1, status: 1 });

export const Goal = mongoose.model('Goal', goalSchema);
