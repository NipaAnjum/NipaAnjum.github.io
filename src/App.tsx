import { useEffect, useState, useRef } from "react";
import { profile, asset, home, anchor, type Paper } from "./model";
import { Mark, Icon, Social } from "./components/UI";
import { Project } from "./components/Project";
import { Home } from "./components/Home";

const links = ["About", "Research", "Publications", "Background", "Contact"];

function Header({ project }: { project: boolean }) {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(project ? "research" : "about");
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll("main section[id],footer[id]"),
    );
    const anchors = document.querySelectorAll<HTMLAnchorElement>("aside a");
    function update() {
      const current = sections.findLast(
        (section) =>
          section.getBoundingClientRect().top < window.innerHeight * 0.33,
      );
      const bottom =
        scrollY + innerHeight > document.documentElement.scrollHeight - 5;
      setActive(
        bottom ? "contact" : project ? "research" : current?.id || "about",
      );
      for (const a of anchors) {
        if (a.hash.slice(1).split("/").at(-1) === current?.id)
          a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      }
      header.current?.classList.toggle("pinned", scrollY > 12);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [project]);
  useEffect(() => {
    if (!open) return;
    function dismiss(e: Event) {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  function theme() {
    const html = document.documentElement;
    html.dataset.theme = html.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem("portfolio-theme", html.dataset.theme);
    } catch {}
  }
  return (
    <header ref={header}>
      <div className="wrap bar">
        <a className="brand" href={home()} onClick={() => setOpen(false)}>
          <Mark />
          {profile.name}
        </a>
        <div className="utility">
          <button
            className="square theme"
            aria-label="Toggle light and dark theme"
            title="Switch theme"
            onClick={theme}
          >
            <Icon name="sun" />
            <Icon name="moon" />
          </button>
          <a
            className="cv"
            href={asset("Nipa-Anjum-CV.pdf")}
            download="Nipa-Anjum-CV.pdf"
            aria-label="Download CV"
          >
            CV <Icon name="cv" />
          </a>
          <button
            className="square menu"
            ref={toggle}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
        <nav id="navigation" aria-label="Main" className={open ? "open" : ""}>
          {links.map((label) => {
            const id = label.toLowerCase();
            return (
              <a
                key={id}
                href={home(id)}
                aria-current={active === id ? "location" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
export function App({ paper }: { paper?: Paper }) {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion:reduce)");
    if (media.matches || !("IntersectionObserver" in window)) return;
    // Reveal below-the-fold content once. No element depends on JS to be visible.
    const watcher = new IntersectionObserver((entries) => {
      let delay = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        watcher.unobserve(entry.target);
        if (media.matches || entry.boundingClientRect.top < innerHeight * 0.45)
          continue;
        entry.target.animate(
          [
            { opacity: 0.35, translate: "0 14px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            duration: 430,
            delay,
            fill: "backwards",
            easing: "cubic-bezier(.22,.68,.15,1)",
          },
        );
        delay += 55;
      }
    });
    document
      .querySelectorAll(".card, .paper, .article figure, .press")
      .forEach((el) => watcher.observe(el));
    return () => watcher.disconnect();
  }, [paper]);
  return (
    <>
      <a className="skip" href={anchor("main", paper)}>
        Skip to content
      </a>
      <Header project={!!paper} />
      <main id="main" tabIndex={-1}>
        {paper ? <Project paper={paper} /> : <Home />}
      </main>
      <footer id="contact">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <h2>Get in touch</h2>
              <p>
                Interested in VR accessibility, human movement or a research
                collaboration?
              </p>
              <a className="email" href={"mailto:" + profile.email}>
                {profile.email} <Icon name="go" />
              </a>
            </div>
            <div>
              <Social labels />
              <a className="orcid" href={"https://orcid.org/" + profile.orcid}>
                ORCID {profile.orcid} <Icon name="go" />
              </a>
            </div>
          </div>
          <div className="between footer-bottom">
            <span>© 2026 {profile.name}</span>
            <a href={anchor("top", paper)} className="link">
              Back to top <Icon name="up" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
