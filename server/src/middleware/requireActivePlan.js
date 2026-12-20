const TRIAL_DAYS = 10;
const PRICE_CENTS = 500;

function getPlanState(user, now = new Date()) {
  const plan = (user && user.plan) || {};
  const trialEndsAt = plan.trialEndsAt
    ? new Date(plan.trialEndsAt)
    : new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);

  const isActive = plan.status === 'active';
  const isTrial = !isActive && plan.status !== 'expired' && trialEndsAt > now;
  const status = isActive ? 'active' : isTrial ? 'trial' : 'expired';

  return {
    status,
    trialDays: TRIAL_DAYS,
    trialEndsAt: trialEndsAt.toISOString(),
    daysRemaining: isTrial ? Math.max(1, Math.ceil((trialEndsAt - now) / (24 * 60 * 60 * 1000))) : 0,
    priceCents: PRICE_CENTS,
    priceDisplay: '$5',
    activatedAt: plan.activatedAt ? new Date(plan.activatedAt).toISOString() : null,
  };
}

function requireActivePlan(req, res, next) {
  const plan = getPlanState(req.user);
  req.plan = plan;

  if (plan.status === 'expired') {
    return res.status(403).json({
      success: false,
      code: 'PLAN_REQUIRED',
      message: 'Your 10-day trial has ended. Pay $5 once to continue using JobTrack.',
      data: { plan },
    });
  }

  return next();
}

module.exports = { requireActivePlan, getPlanState, TRIAL_DAYS, PRICE_CENTS };
