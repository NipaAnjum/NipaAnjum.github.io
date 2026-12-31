import { build } from "esbuild";
import {
  cp,
  mkdir,
  readFile,
  writeFile,
  rm,
  readdir,
  copyFile,
} from "node:fs/promises";
import { resolve } from "node:path";
import { createServer } from "node:http";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { App } from "../src/App";
import { Mark } from "../src/components/UI";
import { papers, profile, doi, pathFor, type Paper } from "../src/model";

const preview = process.argv.includes("--standalone");
const output = "docs";
const media: Record<string, string> = {
  jpg: "image/jpeg",
  webp: "image/webp",
  png: "image/png",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  pdf: "application/pdf",
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  xml: "application/xml",
};
const mime = (s: string) => media[s.split(".").at(-1)!] || "text/plain";
const esc = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const base = profile.base.replace(/\/$/, "");
const fonts = [
  ["@fontsource-variable/dm-sans", "dm-sans-latin-wght-normal", "sans"],
  ["@fontsource-variable/manrope", "manrope-latin-wght-normal", "display"],
  ["@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-500-normal", "mono"],
];
await rm(output, { recursive: true, force: true });
await cp("public", output, { recursive: true });
for (const [pkg, name, target] of fonts) {
  const lib = "node_modules/" + pkg;
  await copyFile(
    lib + "/files/" + name + ".woff2",
    output + "/assets/" + target + ".woff2",
  );
  await copyFile(
    lib + "/LICENSE",
    output + "/assets/" + target + "-license.txt",
  );
}
const mark = renderToStaticMarkup(<Mark />)
  .replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
  .replaceAll("currentColor", "#12b7ae");
await writeFile(output + "/assets/mark.svg", mark);
await writeFile(output + "/.nojekyll", "");
await build({
  entryPoints: ["src/client.tsx", "src/styles/site.css"],
  entryNames: "[name]",
  bundle: true,
  format: "iife",
  outdir: output + "/assets",
  external: ["/assets/*"],
  platform: "browser",
  target: "es2022",
  minify: true,
  legalComments: "eof",
  define: { "process.env.NODE_ENV": '"production"' },
});
const theme =
  "try{if(localStorage.getItem('portfolio-theme')==='light')document.documentElement.dataset.theme='light'}catch{}";
const homeTitle = "Nipa Anjum — Virtual Reality & Accessibility";
function metadata(p?: Paper) {
  const url = p ? base + pathFor(p) : profile.base;
  const title = p ? p.name + " — Nipa Anjum" : homeTitle;
  const description =
    p?.summary ||
    "Computer science Ph.D. student at UT San Antonio studying balance, motion tracking and accessibility in virtual reality.";
  const schema = p
    ? {
        "@type": "ScholarlyArticle",
        headline: p.title,
        author: p.authors.map((name) => ({ "@type": "Person", name })),
        sameAs: doi(p),
        datePublished: String(p.year),
      }
    : {
        "@type": "Person",
        name: profile.name,
        sameAs: [
          profile.linkedin,
          profile.github,
          profile.scholar,
          "https://orcid.org/" + profile.orcid,
        ],
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "The University of Texas at San Antonio",
        },
      };
  const tags = p
    ? [
        ["title", p.title],
        ...p.authors.map((a) => ["author", a]),
        ["doi", p.doi],
        ["publication_date", String(p.year)],
        [p.journal ? "journal_title" : "conference_title", p.publication],
      ]
    : [];
  return (
    "<title>" +
    esc(title) +
    '</title><link rel="canonical" href="' +
    url +
    '"/><meta name="description" content="' +
    esc(description) +
    '"/>' +
    Object.entries({
      title,
      description,
      url,
      type: p ? "article" : "website",
      image: base + "/assets/" + (p?.art || "vr") + ".jpg",
    })
      .map(
        ([k, v]) => '<meta property="og:' + k + '" content="' + esc(v) + '"/>',
      )
      .join("") +
    tags
      .map(
        ([k, v]) =>
          '<meta name="citation_' + k + '" content="' + esc(v) + '"/>',
      )
      .join("") +
    '<script type="application/ld+json">' +
    JSON.stringify({
      "@context": "https://schema.org",
      url,
      ...schema,
    }).replaceAll("<", "\\u003c") +
    "</script>"
  );
}
const start =
  '<!doctype html><html lang="en" data-theme="dark"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><script>' +
  theme +
  "</script>";
for (const p of [undefined, ...papers]) {
  const folder = output + (p ? pathFor(p) : "/");
  await mkdir(folder, { recursive: true });
  const html =
    start +
    metadata(p) +
    '<link rel="icon" href="/assets/mark.svg"/><link rel="stylesheet" href="/assets/site.css"/><script defer src="/assets/client.js"></script></head><body id="top" data-paper="' +
    (p?.slug || "") +
    '"><div id="app">' +
    renderToString(<App paper={p} />) +
    "</div></body></html>";
  await writeFile(folder + "index.html", html);
}
await writeFile(
  output + "/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + base + "/sitemap.xml\n",
);
await writeFile(
  output + "/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["/", ...papers.map(pathFor)]
      .map((path) => "<url><loc>" + base + path + "</loc></url>")
      .join("") +
    "</urlset>",
);
await writeFile(
  output + "/404.html",
  start +
    '<title>Page not found · Nipa Anjum</title><link rel="stylesheet" href="/assets/site.css"/></head><body><main class="wrap section"><h1>Page not found</h1><a href="/" class="link">Return to Nipa Anjum’s portfolio</a></main></body></html>',
);
console.log("Built " + papers.length + " project pages and the homepage.");
if (preview) {
  const dir = output + "/assets/";
  let css = await readFile(dir + "site.css", "utf8");
  const js = (await readFile(dir + "client.js", "utf8")).replace(
    /<\/script/gi,
    "<\\/script",
  );
  const files: Record<string, string> = {};
  let notices = "";
  for (const file of await readdir(dir)) {
    if (file.endsWith(".txt")) notices += await readFile(dir + file, "utf8");
    if (!/\.(png|pdf|webp|woff2)$/.test(file)) continue;
    const data =
      "data:" +
      mime(file) +
      ";base64," +
      (await readFile(dir + file)).toString("base64");
    if (file.endsWith("woff2")) css = css.replace("/assets/" + file, data);
    else files[file] = data;
  }
  const html =
    start +
    "<title>" +
    homeTitle +
    "</title><style>" +
    css +
    '</style></head><body id="top"><div id="app"></div><script>window.files=' +
    JSON.stringify(files) +
    ";</script><script>" +
    js +
    "</script><!--" +
    notices.replaceAll("--", "- -") +
    "--></body></html>";
  await writeFile("Nipa-Anjum-Preview.html", html);
}
if (process.argv.includes("--serve")) {
  const root = resolve(output);
  createServer(async (req, res) => {
    try {
      const url = new URL(req.url!, "http://localhost");
      const path = resolve(
        root,
        "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
      );
      if (!path.startsWith(root + "/")) throw Error();
      const data = await readFile(path);
      res.writeHead(200, { "Content-Type": mime(path) }).end(data);
    } catch {
      res.writeHead(404).end("Page not found");
    }
  }).listen(4173, "127.0.0.1", () => console.log("http://127.0.0.1:4173/"));
}
