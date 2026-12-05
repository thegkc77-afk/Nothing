import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { FarmerProfile } from '../models/FarmerProfile.js';
import { FarmSeason } from '../models/FarmSeason.js';
import { Goal } from '../models/Goal.js';
import { Expense } from '../models/Expense.js';
import { BuyerOffer } from '../models/BuyerOffer.js';
import { HarvestRecord } from '../models/HarvestRecord.js';
import { AIPlan } from '../models/AIPlan.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  signAuthToken,
} from '../middleware/auth.js';

function normalizeEmail(email) {
  return email && email.trim() ? email.trim().toLowerCase() : undefined;
}

function normalizePhone(phone) {
  if (!phone || !phone.trim()) return undefined;
  return phone.replace(/[\s\-()]/g, '').trim();
}

export async function register(req, res, next) {
  try {
    const { name, password } = req.body;
    const email = normalizeEmail(req.body.email);
    const phone = normalizePhone(req.body.phone);

    if (!email && !phone) {
      return sendError(
        res,
        400,
        'Please provide an email address or phone number.',
        'VALIDATION_ERROR'
      );
    }

    const duplicateChecks = [];
    if (email) duplicateChecks.push({ email });
    if (phone) duplicateChecks.push({ phone });

    const existing = await User.findOne({ $or: duplicateChecks });
    if (existing) {
      return sendError(
        res,
        409,
        'An account with this email or phone already exists.',
        'DUPLICATE_ACCOUNT'
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {}),
      passwordHash,
      onboardingCompleted: false,
    });

    const token = signAuthToken(user._id);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return sendSuccess(res, 201, 'Account registered successfully.', {
      user: user.toJSON(),
      token,
      redirectTo: '/onboarding',
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const rawIdentifier = req.body.identifier.trim();
    const { password } = req.body;

    const asEmail = rawIdentifier.includes('@') ? rawIdentifier.toLowerCase() : null;
    const asPhone = !asEmail ? normalizePhone(rawIdentifier) : null;

    const query = asEmail ? { email: asEmail } : { phone: asPhone };
    const user = await User.findOne(query).select('+passwordHash');

    if (!user) {
      return sendError(res, 401, 'Invalid credentials.', 'INVALID_CREDENTIALS');
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return sendError(res, 401, 'Invalid credentials.', 'INVALID_CREDENTIALS');
    }

    const token = signAuthToken(user._id);
    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    return sendSuccess(res, 200, 'Logged in successfully.', {
      user: user.toJSON(),
      token,
      redirectTo: user.onboardingCompleted ? '/app/dashboard' : '/onboarding',
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const profile = await FarmerProfile.findOne({ userId: req.user._id });
    return sendSuccess(res, 200, 'Authenticated user retrieved.', {
      user: req.user.toJSON(),
      profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getAuthCookieOptions(),
    maxAge: undefined,
  });
  return sendSuccess(res, 200, 'Logged out successfully.', {});
}

export async function updateAuthProfile(req, res, next) {
  try {
    const updates = {};
    if (req.body.name !== undefined) updates.name = req.body.name.trim();
    if (req.body.email !== undefined) {
      const email = normalizeEmail(req.body.email);
      if (email) updates.email = email;
    }
    if (req.body.phone !== undefined) {
      const phone = normalizePhone(req.body.phone);
      if (phone) updates.phone = phone;
    }

    const updated = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    return sendSuccess(res, 200, 'Account profile updated.', {
      user: updated.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);

    if (!valid) {
      return sendError(res, 401, 'Current password is incorrect.', 'INVALID_CREDENTIALS');
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return sendSuccess(res, 200, 'Password updated successfully.', {});
  } catch (err) {
    return next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    const userId = req.user._id;
    await Promise.all([
      Expense.deleteMany({ userId }),
      Goal.deleteMany({ userId }),
      BuyerOffer.deleteMany({ userId }),
      HarvestRecord.deleteMany({ userId }),
      AIPlan.deleteMany({ userId }),
      FarmSeason.deleteMany({ userId }),
      FarmerProfile.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    res.clearCookie(AUTH_COOKIE_NAME, {
      ...getAuthCookieOptions(),
      maxAge: undefined,
    });

    return sendSuccess(res, 200, 'Account and all associated records deleted.', {});
  } catch (err) {
    return next(err);
  }
}
