export default function StatsCards({ stats }) {
  const byStatus = stats?.byStatus || {};
  const cards = [
    { label: 'Total', value: stats?.total ?? '—', tone: 'tone-ink', note: 'All tracked roles' },
    { label: 'Applied', value: byStatus.Applied ?? '—', tone: 'tone-blue', note: 'Waiting to hear back' },
    { label: 'Interview', value: byStatus.Interview ?? '—', tone: 'tone-amber', note: 'In progress' },
    { label: 'Offers', value: byStatus.Offer ?? '—', tone: 'tone-green', note: 'Great news!' },
  ];

  return (
    <section className="stats" aria-label="Application statistics">
      {cards.map((c) => (
        <div className={`stat-card ${c.tone}`} key={c.label}>
          <p className="stat-label">{c.label}</p>
          <p className="stat-value">{c.value}</p>
          <p className="stat-note">{c.note}</p>
        </div>
      ))}
    </section>
  );
}
