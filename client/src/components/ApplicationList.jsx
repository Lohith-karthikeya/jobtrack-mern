function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function statusClass(status) {
  const map = {
    Wishlist: 'badge-slate',
    Applied: 'badge-blue',
    Interview: 'badge-amber',
    Offer: 'badge-green',
    Rejected: 'badge-rose',
  };
  return map[status] || 'badge-slate';
}

export default function ApplicationList({ items, loading, statuses, onEdit, onDelete, onStatusChange }) {
  if (loading) {
    return (
      <div className="empty-state">
        <div className="spinner" aria-hidden="true" />
        <p className="empty-title">Loading applications...</p>
        <p className="empty-sub">Fetching your saved records.</p>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><path d="M9 12h.01M9 16h.01M13 12h5M13 16h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </div>
        <p className="empty-title">No applications yet</p>
        <p className="empty-sub">Add your first job application using the form on the left. It will show up here.</p>
      </div>
    );
  }

  return (
    <div className="list">
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Company &amp; role</th>
              <th>Status</th>
              <th>Applied</th>
              <th>Type</th>
              <th className="th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((app) => (
              <tr key={app._id}>
                <td>
                  <div className="company-cell">
                    <div className="company-avatar" aria-hidden="true">
                      {(app.company || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className="company-meta">
                      <div className="company-name-row">
                        <span className="company-name">{app.company}</span>
                        {app.link && (
                          <a
                            className="icon-link"
                            href={app.link}
                            target="_blank"
                            rel="noreferrer noopener"
                            title="Open job link"
                            aria-label={`Open job link for ${app.company}`}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M14 5h5v5M19 5l-9 9M10 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                          </a>
                        )}
                      </div>
                      <p className="role-name">{app.role}</p>
                      <p className="muted small">
                        {[app.location, app.notes ? `Note: ${app.notes.length > 60 ? app.notes.slice(0, 60) + '…' : app.notes}` : '']
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="status-cell">
                    <span className={`badge ${statusClass(app.status)}`}>{app.status}</span>
                    <select
                      className="status-select"
                      value={app.status}
                      onChange={(e) => onStatusChange(app, e.target.value)}
                      aria-label={`Update status for ${app.company}`}
                      title="Quick status update"
                    >
                      {(statuses.length ? statuses : ['Wishlist','Applied','Interview','Offer','Rejected']).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </td>
                <td className="date-cell">{formatDate(app.appliedDate)}</td>
                <td><span className="type-pill">{app.jobType || '—'}</span></td>
                <td className="actions-cell">
                  <button type="button" className="btn btn-small btn-ghost" onClick={() => onEdit(app)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-small btn-danger-ghost" onClick={() => onDelete(app)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="list-footnote">Tip: use the status dropdown in each row for quick updates.</p>
    </div>
  );
}
