import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { bibtex, papers, pathFor, profile } from "../src/model";

test("Publication paths and identifiers stay unique", () => {
  assert.ok(papers.length);
  assert.equal(new Set(papers.map(pathFor)).size, papers.length);
  assert.equal(new Set(papers.map((p) => p.doi)).size, papers.length);
  assert.equal(new URL(profile.base).protocol, "https:");
});
test("CV and homepage assets are included", () => {
  for (const filename of ["vr.jpg", "vr.webp", "Nipa-Anjum-CV.pdf"]) {
    assert.ok(existsSync("public/assets/" + filename), filename);
  }
});
for (const p of papers) {
  test(
    p.slug + " has complete publication details and valid local assets",
    () => {
      assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
      assert.match(p.doi, /^10\.\d{4,9}\/\S+$/);
      assert.ok(p.authors.includes(profile.name));
      assert.ok(bibtex(p).includes(p.doi));
      for (const field of [
        p.title,
        p.publication,
        p.name,
        p.summary,
        p.question,
        p.why,
        p.how,
        p.result,
        p.take,
      ]) {
        assert.ok(field.trim());
      }
      for (const url of [p.resource?.url, p.code]) {
        if (url) assert.equal(new URL(url).protocol, "https:");
      }
      if (p.featured) assert.ok(p.art);
      if (p.art) {
        assert.ok(p.alt);
        for (const suffix of ["webp", "jpg"])
          assert.ok(existsSync("public/assets/" + p.art + "." + suffix));
      }
      for (const f of p.figures || []) {
        assert.ok(f.alt.trim() && f.caption.trim());
        assert.ok(existsSync("public/assets/" + f.src), f.src);
      }
    },
  );
  test(p.slug + " has consistent results", () => {
    if (p.table)
      for (const row of p.table.rows)
        assert.equal(row.length, p.table.cols.length);
    const chart = p.chart;
    if (!chart) return;
    assert.ok(chart.names.length && chart.options.length);
    assert.equal(chart.options.length, chart.values.length);
    assert.ok(chart.highlight >= 0 && chart.highlight < chart.names.length);
    for (const row of chart.values) {
      assert.equal(row.length, chart.names.length);
      for (const value of row)
        assert.ok(value >= 0 && value <= (chart.unit === "%" ? 100 : 1));
    }
  });
}
