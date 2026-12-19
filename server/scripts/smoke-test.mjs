/**
 * Simple smoke test for the JobTrack API.
 * Run while the server is running: node scripts/smoke-test.mjs
 * (Uses Node 18+ built-in fetch)
 */
const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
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

    const meta = await req('/applications/meta');
    log('Meta returns statuses/jobTypes', meta.res.status === 200 && Array.isArray(meta.data.data?.statuses), `statuses=${meta.data.data?.statuses?.length}`);

    const bad = await req('/applications', { method: 'POST', body: JSON.stringify({ company: 'A', role: '', link: 'ftp://bad' }) });
    log('Invalid create returns 400 with details', bad.res.status === 400 && Array.isArray(bad.data.details), `status=${bad.res.status}, details=${bad.data.details?.length}`);

    const goodPayload = { company: 'TestCo', role: 'QA Intern', location: 'Remote', jobType: 'Internship', status: 'Applied', link: 'https://example.com', notes: 'smoke test' };
    const created = await req('/applications', { method: 'POST', body: JSON.stringify(goodPayload) });
    const id = created.data?.data?._id;
    log('Create valid application returns 201', created.res.status === 201 && !!id, `status=${created.res.status}, id=${id}`);

    const got = await req(`/applications/${id}`);
    log('Get by ID returns created record', got.res.status === 200 && got.data.data?.company === 'TestCo', `status=${got.res.status}`);

    const upd = await req(`/applications/${id}`, { method: 'PUT', body: JSON.stringify({ status: 'Interview', notes: 'updated by smoke test' }) });
    log('Update status returns 200', upd.res.status === 200 && upd.data.data?.status === 'Interview', `status=${upd.res.status}, status=${upd.data.data?.status}`);

    const list = await req('/applications?status=Interview&search=TestCo');
    const found = Array.isArray(list.data.data) && list.data.data.some(a => a._id === id);
    log('List with filter returns the record', list.res.status === 200 && found, `count=${list.data.count}`);

    const badId = await req('/applications/not-a-valid-id');
    log('Invalid ID returns 400', badId.res.status === 400, `status=${badId.res.status}`);

    const stats = await req('/applications/stats');
    log('Stats endpoint returns totals', stats.res.status === 200 && typeof stats.data.data?.total === 'number', `total=${stats.data.data?.total}`);

    const del = await req(`/applications/${id}`, { method: 'DELETE' });
    log('Delete returns 200', del.res.status === 200, `status=${del.res.status}`);

    const after = await req(`/applications/${id}`);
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
