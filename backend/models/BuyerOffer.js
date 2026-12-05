import mongoose from 'mongoose';

const buyerOfferSchema = new mongoose.Schema(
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
    buyerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    pricePerQuintal: {
      type: Number,
      required: true,
      min: 0,
    },
    quantityQuintals: {
      type: Number,
      required: true,
      min: 0.01,
    },
    transportationCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    handlingCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    otherSellingExpenses: {
      type: Number,
      default: 0,
      min: 0,
    },
    expectedPaymentDate: {
      type: String,
      trim: true,
    },
    paymentTerms: {
      type: String,
      trim: true,
      maxlength: 300,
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

buyerOfferSchema.index({ userId: 1, seasonId: 1 });

export const BuyerOffer = mongoose.model('BuyerOffer', buyerOfferSchema);
