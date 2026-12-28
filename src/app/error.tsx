"use client";

export default function WorkspaceError({ reset }: { error: Error; reset: () => void }) {
  return <section className="panel empty-state" role="alert"><strong>Workspace could not be displayed</strong><span>Try loading the page again.</span><button className="button secondary" onClick={reset}>Try again</button></section>;
}
