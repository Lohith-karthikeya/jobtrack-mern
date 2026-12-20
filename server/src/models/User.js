const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const TRIAL_DAYS = 10;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      unique: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    plan: {
      status: {
        type: String,
        enum: ['trial', 'active', 'expired'],
        default: 'trial',
      },
      trialEndsAt: {
        type: Date,
        default: () => new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000),
      },
      activatedAt: { type: Date, default: null },
      stripeCustomerId: { type: String, default: null },
      stripeCheckoutSessionId: { type: String, default: null },
      stripePaymentIntentId: { type: String, default: null },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.getPlanState = function () {
  const now = new Date();
  const plan = this.plan || {};
  const fallbackEnd = this.createdAt
    ? new Date(new Date(this.createdAt).getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000)
    : new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
  const trialEndsAt = plan.trialEndsAt ? new Date(plan.trialEndsAt) : fallbackEnd;

  const isActive = plan.status === 'active';
  const isTrial = !isActive && plan.status !== 'expired' && trialEndsAt > now;
  const status = isActive ? 'active' : isTrial ? 'trial' : 'expired';

  return {
    status,
    trialDays: TRIAL_DAYS,
    trialEndsAt: trialEndsAt.toISOString(),
    daysRemaining: isTrial ? Math.max(1, Math.ceil((trialEndsAt - now) / (24 * 60 * 60 * 1000))) : 0,
    priceCents: 500,
    priceDisplay: '$5',
    activatedAt: plan.activatedAt ? new Date(plan.activatedAt).toISOString() : null,
  };
};

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    createdAt: this.createdAt,
    plan: this.getPlanState(),
  };
};

module.exports = mongoose.model('User', userSchema);
