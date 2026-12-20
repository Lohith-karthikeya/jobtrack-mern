import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './services/api.js';
import StatsCards from './components/StatsCards.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import FiltersBar from './components/FiltersBar.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import { BillingBanner, Paywall } from './components/BillingPanel.jsx';
import { Logo } from './components/Brand.jsx';

const DEFAULT_FORM = {
  company: '',
  role: '',
  location: '',
  jobType: 'Full-time',
  status: 'Applied',
  appliedDate: new Date().toISOString().slice(0, 10),
  nextFollowUp: '',
  link: '',
  notes: '',
};

export default function App() {
  const [user, setUser] = useState(null);
  const [billing, setBilling] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingError, setBillingError] = useState('');

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [meta, setMeta] = useState({ statuses: [], jobTypes: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(DEFAULT_FORM);
  const [filters, setFilters] = useState({ status: '', search: '', sort: '-createdAt' });

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    window.clearTimeout(showNotice._t);
    showNotice._t = window.setTimeout(() => setNotice(''), 3000);
  }, []);

  const loadBilling = useCallback(async () => {
    try {
      const res = await api.getBillingStatus();
      setBilling(res.data);
      return res.data;
    } catch (err) {
      setBillingError(err.message || 'Could not load your plan');
      return null;
    }
  }, []);

  useEffect(() => {
    const boot = async () => {
      const token = getToken();
      if (!token) { setAuthReady(true); return; }
      try {
        const res = await api.me();
        setUser(res.data.user);
        setBilling(res.data.user.plan || null);
        await loadBilling();
      } catch {
        setToken('');
        setUser(null);
        setBilling(null);
      } finally {
        setAuthReady(true);
      }
    };
    boot();
  }, [loadBilling]);

  // Handle checkout redirects: real Stripe success, demo mode, cancel, already active.
  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    if (!payment) return;

    const clearQuery = () => window.history.replaceState({}, '', window.location.pathname);

    (async () => {
      try {
        if (payment === 'demo') {
          await api.completeDemoPayment();
          await loadBilling();
          showNotice('Demo payment completed — lifetime access active.');
        } else if (payment === 'success') {
          await loadBilling();
          showNotice('Payment received. Your license is being verified.');
        } else if (payment === 'cancel') {
          showNotice('Checkout cancelled. Your trial is still active.');
        } else if (payment === 'active') {
          showNotice('Lifetime access is already active.');
        }
      } catch (err) {
        setBillingError(err.message || 'Could not finish checkout.');
      } finally {
        clearQuery();
      }
    })();
  }, [user, loadBilling, showNotice]);

  const loadMeta = async () => {
    try { const res = await api.getMeta(); setMeta(res.data); }
    catch { setMeta({ statuses: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'], jobTypes: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'] }); }
  };

  const loadStats = async () => {
    try { const res = await api.getStats(); setStats(res.data); } catch (err) { console.warn('Stats load failed:', err.message); }
  };

  const planStatus = billing?.status || user?.plan?.status || 'trial';

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getApplications(filters);
      setApplications(res.data);
    } catch (err) {
      if (err.status === 401) { handleLogout(); return; }
      if (err.status === 403 && err.data?.code === 'PLAN_REQUIRED') {
        setBilling((prev) => ({ ...prev, ...err.data.data.plan }));
        return;
      }
      setError(err.message || 'Failed to load applications');
    } finally { setLoading(false); }
  };

  useEffect(() => { if (user && planStatus !== 'expired') loadMeta(); }, [user, planStatus]);
  useEffect(() => { if (user && planStatus !== 'expired') loadApplications(); }, [user, planStatus, filters.status, filters.sort]);
  useEffect(() => { if (user && planStatus !== 'expired') loadStats(); }, [user, planStatus, applications.length]);

  const handleAuth = async (mode, payload) => {
    setAuthBusy(true); setAuthError('');
    try {
      const res = mode === 'register' ? await api.register(payload) : await api.login(payload);
      setToken(res.data.token);
      setUser(res.data.user);
      setBilling(res.data.user.plan || null);
      setShowAuth(false);
      await loadBilling();
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally { setAuthBusy(false); }
  };

  const handleLogout = () => {
    setToken(''); setUser(null); setBilling(null); setApplications([]); setStats(null); setEditing(null);
    setForm(DEFAULT_FORM); setError(''); setBillingError(''); setNotice(''); setShowAuth(false);
  };

  const handleUpgrade = async () => {
    setBillingBusy(true); setBillingError('');
    try {
      if (billing?.paymentMode === 'unconfigured') {
        throw new Error('Checkout is not configured yet. Set STRIPE_SECRET_KEY on the API server.');
      }
      const res = await api.createCheckout();
      if (res.data?.url) window.location.href = res.data.url;
      else throw new Error('Checkout did not return a payment URL');
    } catch (err) {
      setBillingError(err.message || 'Could not start checkout');
    } finally { setBillingBusy(false); }
  };

  const handleFilterChange = (patch) => setFilters((prev) => ({ ...prev, ...patch }));
  const handleSearchSubmit = async (e) => { e.preventDefault(); await loadApplications(); };
  const resetForm = () => { setForm(DEFAULT_FORM); setEditing(null); };
  const handleChange = (e) => { const { name, value } = e.target; setForm((prev) => ({ ...prev, [name]: value })); };

  const validateClient = (payload) => {
    if (!payload.company.trim() || payload.company.trim().length < 2) return 'Company name must be at least 2 characters.';
    if (!payload.role.trim() || payload.role.trim().length < 2) return 'Role must be at least 2 characters.';
    if (payload.link && !/^https?:\/\/.+/i.test(payload.link.trim())) return 'Link must start with http:// or https://';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = { ...form, company: form.company.trim(), role: form.role.trim(), location: form.location.trim(), link: form.link.trim(), notes: form.notes.trim(), nextFollowUp: form.nextFollowUp || null };
    const clientErr = validateClient(payload);
    if (clientErr) { setError(clientErr); return; }
    setSaving(true);
    try {
      if (editing) {
        const res = await api.updateApplication(editing._id, payload);
        setApplications((prev) => prev.map((a) => (a._id === editing._id ? res.data : a)));
        showNotice('Application updated.');
      } else {
        const res = await api.createApplication(payload);
        setApplications((prev) => [res.data, ...prev]);
        showNotice('Application added.');
      }
      resetForm();
      loadStats();
    } catch (err) { setError(err.message || 'Failed to save application'); }
    finally { setSaving(false); }
  };

  const handleEdit = (app) => {
    setEditing(app); setError('');
    setForm({
      company: app.company || '', role: app.role || '', location: app.location || '',
      jobType: app.jobType || 'Full-time', status: app.status || 'Applied',
      appliedDate: app.appliedDate ? String(app.appliedDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      nextFollowUp: app.nextFollowUp ? String(app.nextFollowUp).slice(0, 10) : '',
      link: app.link || '', notes: app.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (app) => {
    const ok = window.confirm(`Delete application for ${app.role} at ${app.company}?`);
    if (!ok) return;
    setError('');
    try {
      await api.deleteApplication(app._id);
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
      if (editing?._id === app._id) resetForm();
      showNotice('Application deleted.');
      loadStats();
    } catch (err) { setError(err.message || 'Failed to delete application'); }
  };

  const handleStatusChange = async (app, status) => {
    try {
      const res = await api.updateApplication(app._id, { status });
      setApplications((prev) => prev.map((a) => (a._id === app._id ? res.data : a)));
      loadStats();
    } catch (err) { setError(err.message || 'Failed to update status'); }
  };

  const activeCountLabel = useMemo(() => {
    const count = applications.length;
    return `${count} application${count === 1 ? '' : 's'}`;
  }, [applications.length]);

  if (!authReady) return <div className="app"><div className="container" style={{ padding: '60px 0' }}><p className="muted">Loading…</p></div></div>;

  if (!user && !showAuth) {
    return (
      <div className="app landing">
        <div className="bg-shape bg-shape-a" aria-hidden="true" />
        <div className="bg-shape bg-shape-b" aria-hidden="true" />
        <header className="header">
          <div className="container header-inner">
            <Logo />
            <div className="header-meta"><span className="pill pill-live"><span className="dot" />10-day trial · $5 once</span></div>
          </div>
        </header>
        <main className="container main landing-main">
          <section className="landing-hero">
            <p className="eyebrow">Job search, organized</p>
            <h1 className="hero-title">Keep every opportunity <span className="hero-accent">in sight.</span></h1>
            <p className="hero-sub">Try JobTrack free for 10 days, then pay $5 once. Track roles, statuses, follow-up dates, and notes in one private workspace — with no subscription.</p>
            <div className="landing-actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>Start 10-day free trial</button>
              <a className="btn btn-secondary" href="https://github.com/Lohith-karthikeya/jobtrack-mern" target="_blank" rel="noreferrer noopener">View source</a>
            </div>
            <p className="muted small">No card required for the trial. Your data is private to your account.</p>
          </section>

          <section className="landing-proof panel" aria-label="Product preview">
            <img src="/dashboard-preview.png" alt="JobTrack dashboard with tracked applications" />
          </section>

          <section className="landing-grid" aria-label="Features">
            <article className="panel feature-card"><p className="panel-kicker">Track</p><h2 className="feature-title">Every application, one place</h2><p className="panel-sub">Company, role, location, type, status, link, and notes — with server-side validation.</p></article>
            <article className="panel feature-card"><p className="panel-kicker">Follow up</p><h2 className="feature-title">Never miss the next step</h2><p className="panel-sub">Add a next follow-up date and keep active opportunities visible.</p></article>
            <article className="panel feature-card"><p className="panel-kicker">Private</p><h2 className="feature-title">Your workspace, your data</h2><p className="panel-sub">Secure sign-in with hashed passwords and user-scoped records.</p></article>
          </section>

          <section className="panel pricing-card" aria-label="Pricing">
            <div><p className="panel-kicker">Simple pricing</p><h2 className="panel-title" style={{ marginBottom: 6 }}>One plan. $5 once.</h2><p className="panel-sub">10-day free trial, then a one-time $5 payment. No monthly fee, no renewal.</p></div>
            <div className="pricing-side"><p className="price">$5</p><p className="muted small">one-time · no subscription</p><button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>Start free trial</button></div>
          </section>
        </main>
        <footer className="footer"><div className="container footer-inner"><p><span className="footer-brand">JobTrack</span> · Built by Lohith Karthikeya Taligatla</p><p className="footer-note">MongoDB, Express, React &amp; Node.js</p></div></footer>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app">
        <div className="bg-shape bg-shape-a" aria-hidden="true" />
        <div className="bg-shape bg-shape-b" aria-hidden="true" />
        <header className="header">
          <div className="container header-inner">
            <Logo />
            <button type="button" className="btn btn-ghost btn-small" onClick={() => setShowAuth(false)}>← Back</button>
          </div>
        </header>
        <main className="container main" style={{ paddingTop: 24 }}>
          <AuthScreen onAuth={handleAuth} busy={authBusy} error={authError} />
        </main>
      </div>
    );
  }

  if (!billing && !user.plan) {
    return <div className="app"><div className="container" style={{ padding: '60px 0' }}><p className="muted">Checking your plan…</p></div></div>;
  }

  if (planStatus === 'expired') {
    return (
      <Paywall
        user={user}
        plan={billing || user.plan}
        busy={billingBusy}
        error={billingError}
        onUpgrade={handleUpgrade}
        onLogout={handleLogout}
      />
    );
  }

  const trialDays = billing?.daysRemaining ?? user.plan?.daysRemaining ?? 10;

  return (
    <div className="app">
      <div className="bg-shape bg-shape-a" aria-hidden="true" />
      <div className="bg-shape bg-shape-b" aria-hidden="true" />

      <header className="header">
        <div className="container header-inner">
          <Logo />
          <div className="header-meta" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`pill ${planStatus === 'active' ? 'pill-live' : 'pill-trial'}`}>
              <span className="dot" />{planStatus === 'active' ? 'Lifetime access' : `${trialDays} days trial`}
            </span>
            <span className="pill pill-live"><span className="dot" />{user.name}</span>
            <button type="button" className="btn btn-ghost btn-small" onClick={handleLogout}>Log out</button>
          </div>
        </div>
      </header>

      <main className="container main">
        <section className="hero">
          <p className="eyebrow">Application dashboard</p>
          <h1 className="hero-title">Keep every opportunity <span className="hero-accent">in sight.</span></h1>
          <p className="hero-sub">Track where you applied, follow up on time, and move your job search forward with clarity.</p>
        </section>

        <BillingBanner plan={billing || user.plan} busy={billingBusy} onUpgrade={handleUpgrade} error={billingError} />
        {notice && <div className="banner banner-success" role="status">{notice}</div>}
        {error && <div className="banner banner-error" role="alert">{error}</div>}

        <StatsCards stats={stats} />

        <div className="workspace">
          <section className="panel panel-form">
            <div className="panel-head">
              <div>
                <p className="panel-kicker">{editing ? 'Editing' : 'New entry'}</p>
                <h2 className="panel-title">{editing ? 'Update application' : 'Add an application'}</h2>
                <p className="panel-sub">{editing ? 'Make changes and save to keep your records accurate.' : 'Log a role you have applied to or want to track.'}</p>
              </div>
              {editing && (<button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel edit</button>)}
            </div>
            <ApplicationForm form={form} meta={meta} saving={saving} editing={!!editing} onChange={handleChange} onSubmit={handleSubmit} onCancel={resetForm} />
          </section>

          <section className="panel panel-list">
            <div className="panel-head panel-head-list">
              <div>
                <p className="panel-kicker">Pipeline</p>
                <h2 className="panel-title">Your applications</h2>
                <p className="panel-sub">{activeCountLabel} in view. Update status as you progress.</p>
              </div>
            </div>
            <FiltersBar filters={filters} statuses={meta.statuses} onChange={handleFilterChange} onSearchSubmit={handleSearchSubmit} onRefresh={loadApplications} />
            <ApplicationList items={applications} loading={loading} statuses={meta.statuses} onEdit={handleEdit} onDelete={handleDelete} onStatusChange={handleStatusChange} />
          </section>
        </div>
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
