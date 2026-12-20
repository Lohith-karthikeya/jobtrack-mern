import { useState } from 'react';

export default function AuthScreen({ onAuth, busy, error }) {
  const [mode, setMode] = useState('login'); // login | register
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const onChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const submit = (e) => {
    e.preventDefault();
    onAuth(mode, form);
  };

  return (
    <div className="auth-shell">
      <div className="auth-card panel">
        <p className="panel-kicker">JobTrack</p>
        <h1 className="panel-title" style={{ marginBottom: 8 }}>
          {mode === 'login' ? 'Welcome back' : 'Start your free trial'}
        </h1>
        <p className="panel-sub" style={{ marginBottom: 18 }}>
          {mode === 'login'
            ? 'Sign in to access your private job tracker.'
            : '10 days free, then a one-time $5 payment. No subscription.'}
        </p>
        {error && <div className="banner banner-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
        <form className="form" onSubmit={submit}>
          <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
            {mode === 'register' && (
              <label className="field">
                <span className="field-label">Full name</span>
                <input className="input" name="name" value={form.name} onChange={onChange} placeholder="Your name" required />
              </label>
            )}
            <label className="field">
              <span className="field-label">Email</span>
              <input className="input" type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
            </label>
            <label className="field">
              <span className="field-label">Password</span>
              <input className="input" type="password" name="password" value={form.password} onChange={onChange} placeholder="At least 8 characters" minLength={8} required />
            </label>
          </div>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Start 10-day trial'}
            </button>
          </div>
        </form>
        <p className="muted small" style={{ marginTop: 14 }}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button type="button" className="link-btn" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </p>
      </div>
      <p className="muted small" style={{ textAlign: 'center', marginTop: 14 }}>Private, single-user workspace. Your data stays in your account.</p>
    </div>
  );
}
