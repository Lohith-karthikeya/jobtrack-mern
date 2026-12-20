import { Logo } from './Brand.jsx';

export function BillingBanner({ plan, busy, onUpgrade, error }) {
  if (!plan) return null;

  if (plan.status === 'active') {
    return (
      <div className="banner banner-success billing-banner" role="status">
        <div><strong>Lifetime access active.</strong> You paid once — no subscription, ever.</div>
      </div>
    );
  }

  if (plan.status === 'expired') {
    return (
      <div className="banner banner-error billing-banner" role="alert">
        <div><strong>Trial ended.</strong> Pay $5 once to unlock your workspace again.</div>
        <button type="button" className="btn btn-primary btn-small" onClick={onUpgrade} disabled={busy}>
          {busy ? 'Opening checkout…' : 'Pay $5 once'}
        </button>
        {error && <span className="billing-error">{error}</span>}
      </div>
    );
  }

  return (
    <div className="banner banner-trial billing-banner" role="status">
      <div><strong>{plan.daysRemaining}-day trial remaining.</strong> Then $5 once — no monthly fee.</div>
      <button type="button" className="btn btn-outline btn-small" onClick={onUpgrade} disabled={busy}>
        {busy ? 'Opening checkout…' : 'Unlock now for $5'}
      </button>
      {error && <span className="billing-error">{error}</span>}
    </div>
  );
}

export function Paywall({ user, plan, busy, onUpgrade, error, onLogout }) {
  return (
    <div className="app">
      <div className="bg-shape bg-shape-a" aria-hidden="true" />
      <div className="bg-shape bg-shape-b" aria-hidden="true" />
      <header className="header">
        <div className="container header-inner">
          <Logo />
          <div className="header-meta" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill pill-live"><span className="dot" />{user.name}</span>
            <button type="button" className="btn btn-ghost btn-small" onClick={onLogout}>Log out</button>
          </div>
        </div>
      </header>

      <main className="container main paywall-main">
        <section className="panel paywall-card">
          <p className="eyebrow">Your 10-day trial has ended</p>
          <h1 className="hero-title">Keep your job search <span className="hero-accent">moving.</span></h1>
          <p className="hero-sub">Upgrade once for $5 and continue tracking applications, follow-ups, and statuses in your private workspace.</p>

          <div className="paywall-price-wrap">
            <p className="paywall-price">$5</p>
            <p className="muted small">one-time payment · no subscription</p>
          </div>

          <ul className="paywall-list">
            <li>Full access to your private application dashboard</li>
            <li>Status tracking, search, filters, and follow-up dates</li>
            <li>Pay once and keep access — no renewal, no card on file</li>
          </ul>

          {error && <div className="banner banner-error" role="alert">{error}</div>}
          <button type="button" className="btn btn-primary btn-large" onClick={onUpgrade} disabled={busy}>
            {busy ? 'Opening secure checkout…' : 'Pay $5 once to continue'}
          </button>
          <p className="muted small">Secure checkout by Stripe. Trial started {plan?.trialEndsAt ? new Date(plan.trialEndsAt).toLocaleDateString() : 'recently'}.</p>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <p><span className="footer-brand">JobTrack</span> · Built by Lohith Karthikeya Taligatla</p>
          <p className="footer-note">MongoDB, Express, React &amp; Node.js</p>
        </div>
      </footer>
    </div>
  );
}
