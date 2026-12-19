export default function FiltersBar({ filters, statuses, onChange, onSearchSubmit, onRefresh }) {
  return (
    <div className="filters">
      <form className="search-form" onSubmit={onSearchSubmit}>
        <label className="field search-field">
          <span className="field-label">Search</span>
          <div className="search-input-wrap">
            <span className="search-icon" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8"/><path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
            </span>
            <input
              className="input input-search"
              type="text"
              name="search"
              placeholder="Company or role..."
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value })}
            />
          </div>
        </label>
        <button type="submit" className="btn btn-secondary search-btn">Search</button>
      </form>

      <div className="filters-right">
        <label className="field">
          <span className="field-label">Status</span>
          <select
            className="input"
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value })}
          >
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Sort by</span>
          <select
            className="input"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value })}
          >
            <option value="-createdAt">Newest added</option>
            <option value="createdAt">Oldest added</option>
            <option value="-appliedDate">Applied (newest)</option>
            <option value="appliedDate">Applied (oldest)</option>
            <option value="company">Company (A-Z)</option>
            <option value="-company">Company (Z-A)</option>
          </select>
        </label>

        <button type="button" className="btn btn-ghost refresh-btn" onClick={onRefresh} title="Refresh list">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{verticalAlign:'-2px'}}>
            <path d="M20 7v5h-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M20 12a8 8 0 10-2.34 5.66" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
          </svg>
          <span className="refresh-text">Refresh</span>
        </button>
      </div>
    </div>
  );
}
