import React, { useEffect, useMemo, useState } from 'react';
import { api, getToken, setToken } from './services/api.js';
import StatsCards from './components/StatsCards.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import FiltersBar from './components/FiltersBar.jsx';
import AuthScreen from './components/AuthScreen.jsx';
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
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showAuth, setShowAuth] = useState(false);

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

  useEffect(() => {
    const boot = async () => {
      const token = getToken();
      if (!token) { setAuthReady(true); return; }
      try {
        const res = await api.me();
        setUser(res.data.user);
      } catch {
        setToken('');
      } finally {
        setAuthReady(true);
      }
    };
    boot();
  }, []);

  const loadMeta = async () => {
    try { const res = await api.getMeta(); setMeta(res.data); }
    catch { setMeta({ statuses: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'], jobTypes: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'] }); }
  };

  const loadStats = async () => {
    try { const res = await api.getStats(); setStats(res.data); } catch (err) { console.warn('Stats load failed:', err.message); }
  };

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getApplications(filters);
      setApplications(res.data);
    } catch (err) {
      if (err.status === 401) { handleLogout(); return; }
      setError(err.message || 'Failed to load applications');
    } finally { setLoading(false); }
  };

  useEffect(() => { if (user) loadMeta(); }, [user]);
  useEffect(() => { if (user) loadApplications(); }, [user, filters.status, filters.sort]);
  useEffect(() => { if (user) loadStats(); }, [user, applications.length]);

  const handleAuth = async (mode, payload) => {
    setAuthBusy(true); setAuthError('');
    try {
      const res = mode === 'register' ? await api.register(payload) : await api.login(payload);
      setToken(res.data.token);
      setUser(res.data.user);
      setShowAuth(false);
    } catch (err) {
      setAuthError(err.message || 'Authentication failed');
    } finally { setAuthBusy(false); }
  };

  const handleLogout = () => {
    setToken(''); setUser(null); setApplications([]); setStats(null); setEditing(null); setForm(DEFAULT_FORM); setError(''); setShowAuth(false);
  };

  const handleFilterChange = (patch) => setFilters((prev) => ({ ...prev, ...patch }));
  const handleSearchSubmit = async (e) => { e.preventDefault(); await loadApplications(); };
  const resetForm = () => { setForm(DEFAULT_FORM); setEditing(null); };
  const showNotice = (msg) => { setNotice(msg); window.clearTimeout(showNotice._t); showNotice._t = window.setTimeout(() => setNotice(''), 2500); };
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
            <div className="header-meta"><span className="pill pill-live"><span className="dot" />Free to use</span></div>
          </div>
        </header>
        <main className="container main landing-main">
          <section className="landing-hero">
            <p className="eyebrow">Job search, organized</p>
            <h1 className="hero-title">Keep every opportunity <span className="hero-accent">in sight.</span></h1>
            <p className="hero-sub">JobTrack is a free hosted job application tracker. Log roles, track statuses, set follow-up dates, and keep your search moving — all in one private workspace.</p>
            <div className="landing-actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>Get started free</button>
              <a className="btn btn-secondary" href="https://github.com/Lohith-karthikeya/jobtrack-mern" target="_blank" rel="noreferrer noopener">View source</a>
            </div>
            <p className="muted small">No credit card. No setup. Your data is private to your account.</p>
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
            <div><p className="panel-kicker">Simple pricing</p><h2 className="panel-title" style={{ marginBottom: 6 }}>One plan. Free.</h2><p className="panel-sub">$0 forever for personal job tracking. Built for students and early-career job seekers.</p></div>
            <div className="pricing-side"><p className="price">$0</p><p className="muted small">No card required</p><button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>Create free account</button></div>
          </section>
        </main>
        <footer className="footer"><div className="container footer-inner"><p><span className="footer-brand">JobTrack</span> &middot; Built by Lohith Karthikeya Taligatla</p><p className="footer-note">MongoDB, Express, React &amp; Node.js</p></div></footer>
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

  return (
    <div className="app">
      <div className="bg-shape bg-shape-a" aria-hidden="true" />
      <div className="bg-shape bg-shape-b" aria-hidden="true" />

      <header className="header">
        <div className="container header-inner">
          <Logo />
          <div className="header-meta" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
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
          <p><span className="footer-brand">JobTrack</span> &middot; Built by Lohith Karthikeya Taligatla</p>
          <p className="footer-note">MongoDB, Express, React &amp; Node.js</p>
        </div>
      </footer>
    </div>
  );
}
