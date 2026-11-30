export default function Loading() {
  return (
    <div className="container loading-page" role="status" aria-label="Loading HIPANAW">
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-text" />
      <div className="card-grid">
        {[1, 2, 3].map((x) => (
          <div className="skeleton skeleton-card" key={x} />
        ))}
      </div>
      <span className="sr-only">Loading your next adventure…</span>
    </div>
  );
}
