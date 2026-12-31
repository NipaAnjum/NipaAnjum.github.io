import { createRoot, hydrateRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { App } from "./App";
import { papers, profile, standalone } from "./model";

const element = document.getElementById("app")!;
const getPaper = (slug: string) => papers.find((p) => p.slug === slug);
// Production uses ordinary document URLs, including direct entry from a DOI list.
// A downloaded single-file preview uses the same components and local hash routes.
if (!standalone()) {
  const slug = document.body.dataset.paper || "";
  hydrateRoot(element, <App paper={getPaper(slug)} />);
} else {
  const root = createRoot(element);
  function navigate() {
    const [route, slug, section] = location.hash.slice(1).split("/");
    const paper = route === "project" ? getPaper(slug) : undefined;
    const target = paper ? section : route;
    document.title = paper
      ? paper.name + " — " + profile.name
      : profile.name + " · VR & Accessibility";
    flushSync(() =>
      root.render(<App key={paper?.slug ?? "home"} paper={paper} />),
    );
    if (!target || target === "top")
      window.scrollTo({ top: 0, behavior: "instant" });
    else {
      const el = document.getElementById(target);
      el?.scrollIntoView({ behavior: "instant" });
      if (target === "main") el?.focus({ preventScroll: true });
    }
  }
  navigate();
  window.addEventListener("hashchange", navigate);
}
