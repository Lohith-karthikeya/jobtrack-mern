const User = require('../models/User');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');
const { getPlanState } = require('../middleware/requireActivePlan');

let stripeClient = null;

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  if (!stripeClient) {
    // Loaded lazily so local/dev runs do not require Stripe credentials.
    stripeClient = require('stripe')(process.env.STRIPE_SECRET_KEY);
  }
  return stripeClient;
}

function isDemoPayments() {
  return process.env.DEMO_PAYMENTS === 'true' && process.env.NODE_ENV !== 'production';
}

function clientOrigin() {
  return (process.env.CLIENT_ORIGIN || 'http://localhost:5173').replace(/\/$/, '');
}

const getBillingStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(401, 'Invalid or expired session');

  res.json({
    success: true,
    data: {
      ...getPlanState(user),
      paymentMode: isDemoPayments() ? 'demo' : getStripe() ? 'stripe' : 'unconfigured',
      paymentsConfigured: isDemoPayments() || !!getStripe(),
    },
  });
});

const createCheckoutSession = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new ApiError(401, 'Invalid or expired session');

  const plan = getPlanState(user);
  if (plan.status === 'active') {
    return res.json({
      success: true,
      message: 'Lifetime access is already active',
      data: { url: `${clientOrigin()}/?billing=active`, alreadyActive: true },
    });
  }

  if (isDemoPayments()) {
    return res.json({
      success: true,
      data: {
        url: `${clientOrigin()}/?payment=demo&session_id=demo_${user._id}`,
        sessionId: `demo_${user._id}`,
        mode: 'demo',
      },
    });
  }

  const stripe = getStripe();
  if (!stripe) {
    throw new ApiError(503, 'Payments are not configured. Set STRIPE_SECRET_KEY on the API server.');
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: user.email,
    client_reference_id: user._id.toString(),
    metadata: {
      userId: user._id.toString(),
      product: 'JobTrack lifetime license',
    },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: 500,
          product_data: {
            name: 'JobTrack lifetime license',
            description: 'One-time payment. No subscription. 10-day free trial first.',
          },
        },
      },
    ],
    success_url: `${clientOrigin()}/?payment=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${clientOrigin()}/?payment=cancel`,
  });

  return res.json({ success: true, data: { url: session.url, sessionId: session.id, mode: 'stripe' } });
});

const completeDemoPayment = asyncHandler(async (req, res) => {
  if (!isDemoPayments()) throw new ApiError(404, 'Demo payments are disabled');

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      $set: {
        'plan.status': 'active',
        'plan.activatedAt': new Date(),
        'plan.stripeCheckoutSessionId': `demo_${Date.now()}`,
        'plan.stripePaymentIntentId': 'demo_one_time_payment',
      },
    },
    { new: true }
  );

  res.json({ success: true, message: 'Demo payment completed', data: getPlanState(user) });
});

const stripeWebhook = async (req, res) => {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !secret) {
    return res.status(500).json({ success: false, message: 'Stripe webhook is not configured' });
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], secret);
  } catch (err) {
    return res.status(400).json({ success: false, message: `Webhook signature failed: ${err.message}` });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata?.userId || session.client_reference_id;

    if (session.mode === 'payment' && session.payment_status === 'paid' && userId) {
      await User.findByIdAndUpdate(
        userId,
        {
          $set: {
            'plan.status': 'active',
            'plan.activatedAt': new Date(),
            'plan.stripeCheckoutSessionId': session.id,
            'plan.stripePaymentIntentId': session.payment_intent || null,
          },
        },
        { new: true }
      );
    }
  }

  return res.json({ received: true });
};

module.exports = { getBillingStatus, createCheckoutSession, completeDemoPayment, stripeWebhook };
