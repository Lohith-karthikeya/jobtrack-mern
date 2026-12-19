import React, { useEffect, useMemo, useState } from 'react';
import { api } from './services/api.js';
import StatsCards from './components/StatsCards.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';
import FiltersBar from './components/FiltersBar.jsx';

const DEFAULT_FORM = {
  company: '',
  role: '',
  location: '',
  jobType: 'Full-time',
  status: 'Applied',
  appliedDate: new Date().toISOString().slice(0, 10),
  link: '',
  notes: '',
};

export default function App() {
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

  const loadMeta = async () => {
    try {
      const res = await api.getMeta();
      setMeta(res.data);
    } catch (err) {
      // fallback so UI still works if meta endpoint fails
      setMeta({
        statuses: ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'],
        jobTypes: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'],
      });
    }
  };

  const loadStats = async () => {
    try {
      const res = await api.getStats();
      setStats(res.data);
    } catch (err) {
      // non-blocking; keep UI usable
      console.warn('Stats load failed:', err.message);
    }
  };

  const loadApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getApplications(filters);
      setApplications(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    loadApplications();
  }, [filters.status, filters.sort]); // search triggered manually via button/enter

  useEffect(() => {
    loadStats();
  }, [applications.length]);

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    await loadApplications();
  };

  const resetForm = () => {
    setForm(DEFAULT_FORM);
    setEditing(null);
  };

  const showNotice = (msg) => {
    setNotice(msg);
    window.clearTimeout(showNotice._t);
    showNotice._t = window.setTimeout(() => setNotice(''), 2500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateClient = (payload) => {
    if (!payload.company.trim() || payload.company.trim().length < 2) return 'Company name must be at least 2 characters.';
    if (!payload.role.trim() || payload.role.trim().length < 2) return 'Role must be at least 2 characters.';
    if (payload.link && !/^https?:\/\/.+/i.test(payload.link.trim())) return 'Link must start with http:// or https://';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      link: form.link.trim(),
      notes: form.notes.trim(),
    };

    const clientErr = validateClient(payload);
    if (clientErr) {
      setError(clientErr);
      return;
    }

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
    } catch (err) {
      setError(err.message || 'Failed to save application');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (app) => {
    setEditing(app);
    setError('');
    setForm({
      company: app.company || '',
      role: app.role || '',
      location: app.location || '',
      jobType: app.jobType || 'Full-time',
      status: app.status || 'Applied',
      appliedDate: app.appliedDate ? String(app.appliedDate).slice(0, 10) : new Date().toISOString().slice(0, 10),
      link: app.link || '',
      notes: app.notes || '',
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
    } catch (err) {
      setError(err.message || 'Failed to delete application');
    }
  };

  const handleStatusChange = async (app, status) => {
    // Quick inline status update (demonstrates PATCH-like update via PUT)
    try {
      const res = await api.updateApplication(app._id, { status });
      setApplications((prev) => prev.map((a) => (a._id === app._id ? res.data : a)));
      loadStats();
    } catch (err) {
      setError(err.message || 'Failed to update status');
    }
  };

  const activeCountLabel = useMemo(() => {
    const count = applications.length;
    return `${count} application${count === 1 ? '' : 's'}`;
  }, [applications.length]);

  return (
    <div className="app">
      <div className="bg-shape bg-shape-a" aria-hidden="true" />
      <div className="bg-shape bg-shape-b" aria-hidden="true" />

      <header className="header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <span />
            </div>
            <div>
              <p className="brand-name">JobTrack</p>
              <p className="brand-tag">Your job search, organized.</p>
            </div>
          </div>
          <div className="header-meta">
            <span className="pill pill-live"><span className="dot" />Live tracker</span>
          </div>
        </div>
      </header>

      <main className="container main">
        <section className="hero">
          <p className="eyebrow">Application dashboard</p>
          <h1 className="hero-title">
            Keep every opportunity <span className="hero-accent">in sight.</span>
          </h1>
          <p className="hero-sub">
            Track where you applied, follow up on time, and move your job search forward with clarity.
          </p>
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
                <p className="panel-sub">
                  {editing ? 'Make changes and save to keep your records accurate.' : 'Log a role you have applied to or want to track.'}
                </p>
              </div>
              {editing && (
                <button type="button" className="btn btn-ghost" onClick={resetForm}>
                  Cancel edit
                </button>
              )}
            </div>

            <ApplicationForm
              form={form}
              meta={meta}
              saving={saving}
              editing={!!editing}
              onChange={handleChange}
              onSubmit={handleSubmit}
              onCancel={resetForm}
            />
          </section>

          <section className="panel panel-list">
            <div className="panel-head panel-head-list">
              <div>
                <p className="panel-kicker">Pipeline</p>
                <h2 className="panel-title">Your applications</h2>
                <p className="panel-sub">{activeCountLabel} in view. Update status as you progress.</p>
              </div>
            </div>

            <FiltersBar
              filters={filters}
              statuses={meta.statuses}
              onChange={handleFilterChange}
              onSearchSubmit={handleSearchSubmit}
              onRefresh={loadApplications}
            />

            <ApplicationList
              items={applications}
              loading={loading}
              statuses={meta.statuses}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          </section>
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <p><span className="footer-brand">JobTrack</span> &middot; Built with MongoDB, Express, React &amp; Node.js</p>
          <p className="footer-note">Keep going &mdash; the right role is out there.</p>
        </div>
      </footer>
    </div>
  );
}
