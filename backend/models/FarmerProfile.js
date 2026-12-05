import mongoose from 'mongoose';

const farmerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    preferredName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    state: {
      type: String,
      default: 'Bihar',
      trim: true,
      maxlength: 80,
    },
    district: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    village: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    landArea: {
      type: Number,
      required: true,
      min: 0.01,
    },
    landUnit: {
      type: String,
      enum: ['acres', 'hectares', 'bigha'],
      default: 'acres',
    },
    bighaConversionFactor: {
      type: Number,
      min: 0.05,
      max: 5,
    },
    landAreaAcres: {
      type: Number,
      required: true,
      min: 0.01,
    },
    irrigationType: {
      type: String,
      enum: ['Canal', 'Tubewell', 'Rainfed', 'Drip / Sprinkler', 'Mixed'],
      default: 'Tubewell',
    },
    preferredLanguage: {
      type: String,
      enum: ['en', 'hi'],
      default: 'en',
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

export const FarmerProfile = mongoose.model('FarmerProfile', farmerProfileSchema);
