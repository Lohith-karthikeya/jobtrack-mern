export function Logo({ compact = false }) {
  return (
    <div className="brand">
      <div className="brand-mark" aria-hidden="true"><span /></div>
      <div>
        <p className="brand-name">JobTrack</p>
        {!compact && <p className="brand-tag">Your job search, organized.</p>}
      </div>
    </div>
  );
}
