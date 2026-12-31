import { useState } from "react";
import { asset, papers, profile, projectLink } from "../model";
import { Portrait } from "./Portrait";
import { Icon, Social } from "./UI";
import { Publications } from "./Library";
const sections = [
  ["career", "Experience"],
  ["education", "Education"],
  ["highlights", "Talks & honors"],
] as const;
function Background() {
  const [tab, setTab] = useState<(typeof sections)[number][0]>("career");
  return (
    <section id="background" className="tint">
      <div className="wrap section">
        <div className="section-head">
          <h2>Background</h2>
          <div className="tabs" role="group" aria-label="Background categories">
            {sections.map(([id, label]) => (
              <button
                key={id}
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="timeline" key={tab}>
          {profile[tab].map((entry) => (
            <article key={entry.title}>
              <div className="date">{entry.date}</div>
              <h3>{entry.title}</h3>
              <strong>{entry.at}</strong>
              <p>{entry.body}</p>
            </article>
          ))}
        </div>
        <div className="press">
          <h3>In the news</h3>
          {profile.press.map((item) => (
            <a key={item.url} href={item.url}>
              <span className="date">{item.publication}</span>
              <strong>
                {item.title}
                <Icon name="go" />
              </strong>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Home() {
  return (
    <>
      <section className="hero" id="about">
        <div className="wrap intro">
          <div className="bio">
            <p className="kicker">Virtual reality &amp; accessibility</p>
            <h1>
              {profile.name}
              <span>.</span>
            </h1>
            <p className="role">Ph.D. Student in Computer Science</p>
            <a className="university" href="https://www.utsa.edu/">
              The University of Texas at San Antonio
            </a>
            <p className="summary">
              I study how people maintain their balance in virtual reality. With
              my advisor, <a href={profile.advisor}>Dr. John Quarles</a>, I use
              motion tracking and machine learning to make VR more accessible
              for people with balance and mobility impairments.
            </p>
            <div className="cta">
              <a className="btn" href="#research">
                Explore research <Icon name="down" />
              </a>
              <Social />
            </div>
          </div>
          <Portrait />
        </div>
      </section>
      <section id="research" className="tint">
        <div className="wrap section featured">
          <div className="section-head">
            <h2>Featured research</h2>
            <a href="#publications" className="link">
              Browse publications <Icon name="right" />
            </a>
          </div>
          <div className="gallery">
            {papers
              .filter((p) => p.featured)
              .map((p) => (
                <a href={projectLink(p)} className="card" key={p.slug}>
                  <div className="cover">
                    <img
                      width="768"
                      height="512"
                      alt={p.alt || ""}
                      src={asset(p.art + ".webp")}
                    />
                  </div>
                  <div className="caption">
                    <div className="date">
                      {p.venue} <span>·</span> {p.year}
                    </div>
                    <h3>
                      {p.name}
                      <Icon name="go" />
                    </h3>
                    <p>{p.summary}</p>
                  </div>
                </a>
              ))}
          </div>
        </div>
      </section>
      <Publications />
      <Background />
    </>
  );
}
