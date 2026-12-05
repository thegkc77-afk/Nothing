import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: [
        'seeds',
        'fertilisers',
        'irrigation',
        'labour',
        'machinery',
        'transportation',
        'crop-protection',
        'storage',
        'other',
      ],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    expenseDate: {
      type: String,
      required: true,
      trim: true,
    },
    clientMutationId: {
      type: String,
      trim: true,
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

expenseSchema.index({ userId: 1, seasonId: 1, expenseDate: -1 });
expenseSchema.index(
  { userId: 1, clientMutationId: 1 },
  { unique: true, sparse: true }
);

export const Expense = mongoose.model('Expense', expenseSchema);
