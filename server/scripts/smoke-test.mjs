/**
 * Smoke test for the JobTrack API (auth + billing + CRUD).
 * Run while the server is running: node scripts/smoke-test.mjs
 * DEMO_PAYMENTS=true is required for the demo checkout checks.
 * (Uses Node 18+ built-in fetch)
 */
const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function req(path, options = {}, token = '') {
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function main() {
  const results = [];
  const log = (name, ok, detail = '') => {
    results.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'} - ${name}${detail ? ` (${detail})` : ''}`);
  };

  try {
    const health = await req('/health');
    log('Health check returns 200', health.res.status === 200 && health.data.success === true, `status=${health.res.status}`);

    const email = `smoke_${Date.now()}@example.com`;
    const reg = await req('/auth/register', { method: 'POST', body: JSON.stringify({ name: 'Smoke Test', email, password: 'Password123!' }) });
    const token = reg.data?.data?.token;
    log('Register returns 201 + token + 10-day trial', reg.res.status === 201 && !!token && reg.data?.data?.user?.plan?.status === 'trial' && reg.data?.data?.user?.plan?.trialDays === 10, `status=${reg.res.status}`);

    const me = await req('/auth/me', {}, token);
    log('Auth /me returns user', me.res.status === 200 && me.data?.data?.user?.email === email, `status=${me.res.status}`);

    const billing = await req('/billing/status', {}, token);
    log('Billing status returns trial plan', billing.res.status === 200 && billing.data?.data?.status === 'trial', `status=${billing.res.status}, days=${billing.data?.data?.daysRemaining}`);

    const checkout = await req('/billing/checkout', { method: 'POST' }, token);
    log('Checkout creates a payment session', checkout.res.status === 200 && !!checkout.data?.data?.url, `mode=${checkout.data?.data?.mode}`);

    const paid = await req('/billing/demo-complete', { method: 'POST' }, token);
    log('Demo payment activates lifetime plan', paid.res.status === 200 && paid.data?.data?.status === 'active', `status=${paid.res.status}`);

    const active = await req('/billing/status', {}, token);
    log('Billing status reflects active license', active.res.status === 200 && active.data?.data?.status === 'active', `status=${active.res.status}`);

    const meta = await req('/applications/meta', {}, token);
    log('Meta returns statuses/jobTypes', meta.res.status === 200 && Array.isArray(meta.data.data?.statuses), `statuses=${meta.data.data?.statuses?.length}`);

    const bad = await req('/applications', { method: 'POST', body: JSON.stringify({ company: 'A', role: '', link: 'ftp://bad' }) }, token);
    log('Invalid create returns 400 with details', bad.res.status === 400 && Array.isArray(bad.data.details), `status=${bad.res.status}, details=${bad.data.details?.length}`);

    const goodPayload = { company: 'TestCo', role: 'QA Intern', location: 'Remote', jobType: 'Internship', status: 'Applied', link: 'https://example.com', notes: 'smoke test', nextFollowUp: '2026-12-25' };
    const created = await req('/applications', { method: 'POST', body: JSON.stringify(goodPayload) }, token);
    const id = created.data?.data?._id;
    log('Create valid application returns 201', created.res.status === 201 && !!id, `status=${created.res.status}, id=${id}`);

    const got = await req(`/applications/${id}`, {}, token);
    log('Get by ID returns created record', got.res.status === 200 && got.data.data?.company === 'TestCo', `status=${got.res.status}`);

    const upd = await req(`/applications/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'Interview', notes: 'updated by smoke test' }) }, token);
    log('Update status returns 200', upd.res.status === 200 && upd.data.data?.status === 'Interview', `status=${upd.res.status}, status=${upd.data.data?.status}`);

    const list = await req('/applications?status=Interview&search=TestCo', {}, token);
    const found = Array.isArray(list.data.data) && list.data.data.some(a => a._id === id);
    log('List with filter returns the record', list.res.status === 200 && found, `count=${list.data.count}`);

    const badId = await req('/applications/not-a-valid-id', {}, token);
    log('Invalid ID returns 400', badId.res.status === 400, `status=${badId.res.status}`);

    const stats = await req('/applications/stats', {}, token);
    log('Stats endpoint returns totals', stats.res.status === 200 && typeof stats.data.data?.total === 'number', `total=${stats.data.data?.total}`);

    const noAuth = await req('/applications');
    log('Unauthed request returns 401', noAuth.res.status === 401, `status=${noAuth.res.status}`);

    const del = await req(`/applications/${id}`, { method: 'DELETE' }, token);
    log('Delete returns 200', del.res.status === 200, `status=${del.res.status}`);

    const after = await req(`/applications/${id}`, {}, token);
    log('Deleted record returns 404', after.res.status === 404, `status=${after.res.status}`);
  } catch (err) {
    console.error('SMOKE TEST ERROR:', err.message);
    process.exit(1);
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  process.exit(failed.length ? 1 : 0);
}

main();
