import raw from "./data/papers.json";
export { default as profile } from "./data/profile.json";

export interface Chart {
  title: string;
  control: string;
  options: string[];
  names: string[];
  values: number[][];
  note: string;
  unit: string;
  highlight: number;
}
export interface ResultTable {
  title: string;
  note: string;
  cols: string[];
  rows: string[][];
}
export interface Figure {
  title: string;
  src: string;
  alt: string;
  caption: string;
}
export interface Paper {
  slug: string;
  name: string;
  title: string;
  authors: string[];
  venue: string;
  year: number;
  doi: string;
  publication: string;
  journal: boolean;
  featured: boolean;
  code?: string;
  summary: string;
  question: string;
  why: string;
  how: string;
  result: string;
  take: string;
  resource?: { url: string; label: string };
  art?: string;
  alt?: string;
  funding?: string;
  figures?: Figure[];
  chart?: Chart;
  table?: ResultTable;
}
export const papers: Paper[] = raw;
export const doi = (p: Paper) => "https://doi.org/" + p.doi;
export const pathFor = (p: Paper) => "/projects/" + p.slug + "/";
export function bibtex(p: Paper) {
  const id =
    p.authors[0].split(" ").at(-1)?.toLowerCase() +
    String(p.year) +
    p.slug.replaceAll("-", "");
  const authors = p.authors
    .map((name) =>
      name === "Robert Gonzalez Jr." ? "Gonzalez, Jr., Robert" : name,
    )
    .join(" and ");
  return [
    "@" + (p.journal ? "article" : "inproceedings") + "{" + id + ",",
    "  title = {{" + p.title + "}},",
    "  author = {" + authors + "},",
    "  " +
      (p.journal ? "journal" : "booktitle") +
      " = {" +
      p.publication +
      "},",
    "  year = {" + p.year + "},",
    "  doi = {" + p.doi + "},",
    "  url = {" + doi(p) + "}",
    "}",
  ].join("\n");
}
declare global {
  interface Window {
    files?: Record<string, string>;
  }
}
export const standalone = () => typeof window !== "undefined" && !!window.files;
export function asset(name: string) {
  return standalone() ? window.files![name] : "/assets/" + name;
}
export const home = (id = "about") => (standalone() ? "" : "/") + "#" + id;
export const projectLink = (p: Paper) =>
  standalone() ? "#project/" + p.slug : pathFor(p);
// Keep the paper identifier when navigating within an offline preview.
export const anchor = (id: string, paper?: Paper) =>
  standalone() && paper ? projectLink(paper) + "/" + id : "#" + id;
