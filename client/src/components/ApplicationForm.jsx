export default function ApplicationForm({ form, meta, saving, editing, onChange, onSubmit, onCancel }) {
  const statuses = meta.statuses?.length ? meta.statuses : ['Wishlist', 'Applied', 'Interview', 'Offer', 'Rejected'];
  const jobTypes = meta.jobTypes?.length ? meta.jobTypes : ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'];

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="form-grid">
        <label className="field">
          <span className="field-label">Company <span className="req">*</span></span>
          <input
            className="input"
            name="company"
            value={form.company}
            onChange={onChange}
            placeholder="e.g. Acme Labs"
            maxLength={100}
            required
          />
        </label>

        <label className="field">
          <span className="field-label">Role <span className="req">*</span></span>
          <input
            className="input"
            name="role"
            value={form.role}
            onChange={onChange}
            placeholder="e.g. Frontend Developer Intern"
            maxLength={100}
            required
          />
        </label>

        <label className="field">
          <span className="field-label">Location</span>
          <input
            className="input"
            name="location"
            value={form.location}
            onChange={onChange}
            placeholder="e.g. Remote / Hyderabad"
            maxLength={100}
          />
        </label>

        <label className="field">
          <span className="field-label">Job type</span>
          <select className="input" name="jobType" value={form.jobType} onChange={onChange}>
            {jobTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Status</span>
          <select className="input" name="status" value={form.status} onChange={onChange}>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Applied date</span>
          <input
            className="input"
            type="date"
            name="appliedDate"
            value={form.appliedDate}
            onChange={onChange}
          />
        </label>

        <label className="field field-span-2">
          <span className="field-label">Job link</span>
          <input
            className="input"
            name="link"
            value={form.link}
            onChange={onChange}
            placeholder="https://..."
            maxLength={500}
          />
        </label>

        <label className="field field-span-2">
          <span className="field-label">Notes</span>
          <textarea
            className="input input-textarea"
            name="notes"
            value={form.notes}
            onChange={onChange}
            placeholder="Referral, interview notes, follow-up date..."
            maxLength={1000}
            rows={4}
          />
          <span className="field-hint">{form.notes.length}/1000</span>
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : editing ? 'Save changes' : 'Add application'}
        </button>
        {editing && (
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        )}
        <p className="form-footnote"><span className="req">*</span> Required fields. Data is validated on the server too.</p>
      </div>
    </form>
  );
}
