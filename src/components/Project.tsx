import { useState } from "react";
import {
  anchor,
  asset,
  doi,
  home,
  papers,
  projectLink,
  type Paper,
  type Chart,
  type ResultTable,
  type Figure,
} from "../model";
import { Authors, Icon, Citation, Dialog } from "./UI";

function Plot({ chart }: { chart: Chart }) {
  const [metric, setMetric] = useState(0);
  const percent = chart.unit === "%";
  return (
    <figure className="plot panel">
      <h3>{chart.title}</h3>
      <label>
        {chart.control}
        <select
          value={metric}
          onChange={(e) => setMetric(Number(e.target.value))}
        >
          {chart.options.map((label, i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" aria-atomic="true">
        {chart.names.map((name, i) => {
          const n = chart.values[metric][i];
          return (
            <div
              className={
                "plot-row" + (i === chart.highlight ? " emphasis" : "")
              }
              key={name}
            >
              <span>{name}</span>
              <div aria-hidden="true">
                <i
                  style={{
                    transform: "scaleX(" + (percent ? n / 100 : n) + ")",
                  }}
                />
              </div>
              <strong>{percent ? n.toFixed(2) + "%" : n.toFixed(3)}</strong>
            </div>
          );
        })}
      </div>
      <figcaption>{chart.note}</figcaption>
    </figure>
  );
}
function Results({ table }: { table: ResultTable }) {
  return (
    <figure className="panel table">
      <table>
        <caption>{table.title}</caption>
        <thead>
          <tr>
            {table.cols.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {values.map((value, i) => (
                <td key={i}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>{table.note}</figcaption>
    </figure>
  );
}
function Illustration({ fig }: { fig: Figure }) {
  const [open, setOpen] = useState(false);
  return (
    <figure className="original panel">
      <h3>{fig.title}</h3>
      <button
        className="enlarge"
        aria-label={"Enlarge " + fig.title}
        onClick={() => setOpen(true)}
      >
        <img src={asset(fig.src)} alt={fig.alt} loading="lazy" />
        <span>
          <Icon name="expand" />
        </span>
      </button>
      <figcaption>{fig.caption}</figcaption>
      {open && (
        <Dialog title={fig.title} onClose={() => setOpen(false)}>
          <div className="zoom">
            <img src={asset(fig.src)} alt={fig.alt} />
          </div>
        </Dialog>
      )}
    </figure>
  );
}
const links = [
  ["question", "Research question"],
  ["method", "Method"],
  ["results", "Findings"],
  ["discussion", "Implications"],
  ["citation", "Citation"],
];
export function Project({ paper: p }: { paper: Paper }) {
  const next = papers[(papers.indexOf(p) + 1) % papers.length];
  return (
    <>
      <section className="tint project-head">
        <div className="wrap">
          <a className="back link" href={home("publications")}>
            <Icon name="left" />
            Publications
          </a>
          <div className="overview">
            <div>
              <p className="kicker">
                {p.venue} · {p.year}
              </p>
              <h1>{p.name}</h1>
              <p className="authors">
                <Authors paper={p} />
              </p>
              <div className="actions">
                <a className="btn" href={doi(p)}>
                  Read paper <Icon name="go" />
                </a>
                {p.code && (
                  <a className="btn outline" href={p.code}>
                    <Icon name="github" />
                    Code
                  </a>
                )}
                {p.resource && (
                  <a className="btn outline" href={p.resource.url}>
                    {p.resource.label} <Icon name="go" />
                  </a>
                )}
                <a className="link" href={anchor("citation", p)}>
                  Cite <Icon name="cite" />
                </a>
              </div>
            </div>
            {p.art ? (
              <img
                width="768"
                height="512"
                className="project-art"
                alt={p.alt}
                src={asset(p.art + ".webp")}
              />
            ) : (
              p.table && <Results table={p.table} />
            )}
          </div>
        </div>
      </section>
      <div className="wrap reading">
        <nav className="jump" aria-label="Paper sections">
          {links.slice(1).map(([id, name]) => (
            <a key={id} href={anchor(id, p)}>
              {name}
            </a>
          ))}
        </nav>
        <aside>
          <nav aria-label="Within this paper">
            <div className="date">On this page</div>
            {links.map(([id, name]) => (
              <a key={id} href={anchor(id, p)}>
                {name}
              </a>
            ))}
          </nav>
        </aside>
        <article className="article">
          <section id="question">
            <h2>{p.question}</h2>
            <p>{p.why}</p>
          </section>
          <section id="method">
            <h2>How we studied it</h2>
            <p>{p.how}</p>
            {p.figures?.[0] && <Illustration fig={p.figures[0]} />}
          </section>
          <section id="results">
            <h2>What we found</h2>
            <p>{p.result}</p>
            {p.chart && <Plot chart={p.chart} />}
            {p.figures?.slice(1).map((fig) => (
              <Illustration fig={fig} key={fig.src} />
            ))}
          </section>
          <section id="discussion">
            <h2>What it means</h2>
            <p>{p.take}</p>
            {p.funding && <p className="funding">Supported by {p.funding}.</p>}
          </section>
          <section id="citation">
            <h2>Cite this paper</h2>
            <h3>{p.title}</h3>
            <p className="authors">
              <Authors paper={p} />
            </p>
            <p>
              <em>{p.publication}</em>, {p.year}.
            </p>
            <a className="link" href={doi(p)}>
              {p.doi} <Icon name="go" />
            </a>
            <details>
              <summary>
                BibTeX <Icon name="chevron" />
              </summary>
              <Citation paper={p} />
            </details>
          </section>
        </article>
      </div>
      <a className="wrap next-paper" href={projectLink(next)}>
        <span className="date">Next project</span>
        <strong>
          {next.name} <Icon name="right" />
        </strong>
      </a>
    </>
  );
}
