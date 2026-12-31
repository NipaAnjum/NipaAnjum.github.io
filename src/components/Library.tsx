import { useState } from "react";
import { papers, doi, projectLink, type Paper } from "../model";
import { Authors, Icon, Dialog, Citation } from "./UI";
const years = Array.from(new Set(papers.map((p) => p.year))).sort(
  (a, b) => b - a,
);
export function Publications() {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [citing, setCiting] = useState<Paper | null>(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const results = papers.filter((p) => {
    const fields = [
      p.name,
      p.venue,
      p.year,
      p.publication,
      p.title,
      p.doi,
      ...p.authors,
    ]
      .join(" ")
      .toLowerCase();
    return (
      (!year || String(p.year) === year) &&
      terms.every((term) => fields.includes(term))
    );
  });
  const filtered = Boolean(year || query.trim());
  const shown = expanded || filtered ? results : results.slice(0, 4);
  return (
    <section id="publications" className="section wrap">
      <div className="section-head">
        <h2>Publications</h2>
        <div className="filters">
          <label>
            <Icon name="search" />
            <input
              type="search"
              aria-label="Search publications"
              placeholder="Title, author or venue"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            aria-label="Publication year"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">All years</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="sr-only" role="status">
        {shown.length} of {results.length} matching papers shown
      </div>
      {shown.map((p) => (
        <article key={p.slug} className="paper">
          <div className="paper-meta">
            <span>{p.venue}</span> {p.year}
          </div>
          <div>
            <h3>
              <a href={projectLink(p)}>{p.title}</a>
            </h3>
            <p className="authors">
              <Authors paper={p} />
            </p>
            <div className="tools">
              <a href={projectLink(p)}>
                Project <Icon name="right" />
              </a>
              <a href={doi(p)}>
                Paper <Icon name="go" />
              </a>
              {p.code && (
                <a href={p.code}>
                  Code <Icon name="github" />
                </a>
              )}
              <button
                onClick={() => setCiting(p)}
                aria-label={"Cite " + p.name}
              >
                Cite <Icon name="cite" />
              </button>
            </div>
          </div>
        </article>
      ))}
      {!shown.length && (
        <div className="empty">
          No publications match those filters.{" "}
          <button
            className="link"
            onClick={() => {
              setYear("");
              setQuery("");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {!filtered && papers.length > 4 && (
        <button
          className="btn outline show-more"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded(!expanded);
            if (expanded)
              document.getElementById("publications")?.scrollIntoView();
          }}
        >
          {expanded
            ? "Show recent papers"
            : "Show all " + papers.length + " papers"}
          <Icon name={expanded ? "up" : "down"} />
        </button>
      )}
      {citing && (
        <Dialog title="BibTeX citation" onClose={() => setCiting(null)}>
          <Citation paper={citing} />
        </Dialog>
      )}
    </section>
  );
}
