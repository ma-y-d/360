export default function Loading() {
  return <div className="loading-view" role="status" aria-label="Loading workspace"><div className="skeleton skeleton-title"/><div className="skeleton skeleton-subtitle"/><div className="metrics-grid">{[1,2,3,4].map(n => <div className="skeleton skeleton-card" key={n}/>)}</div><div className="skeleton skeleton-chart"/><span className="sr-only">Loading workspace</span></div>;
}
