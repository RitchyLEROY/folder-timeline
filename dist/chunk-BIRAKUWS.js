// src/components/FolderTimeline.tsx
import { jsx, jsxs } from "preact/jsx-runtime";
var ONGOING = /^\s*(aujourd|today|pr[ée]sent|now|en cours)/i;
function parseYear(raw) {
  if (raw === void 0 || raw === null || raw === "") return null;
  if (raw instanceof Date) return raw.getFullYear();
  if (typeof raw === "number") return raw;
  const m = String(raw).match(/-?\d{1,4}/);
  return m ? parseInt(m[0], 10) : null;
}
function getRange(fm) {
  const start = parseYear(fm?.annee_debut ?? fm?.annee ?? fm?.year ?? fm?.date);
  if (start === null) return null;
  const rawEnd = fm?.annee_fin;
  if (typeof rawEnd === "string" && ONGOING.test(rawEnd)) {
    return { start, end: (/* @__PURE__ */ new Date()).getFullYear(), ongoing: true };
  }
  const end = parseYear(rawEnd);
  return { start, end: end !== null && end !== start ? end : null, ongoing: false };
}
function formatYear(y) {
  return y < 0 ? `${Math.abs(y)} av. J.-C.` : String(y);
}
function formatRange(r) {
  if (r.ongoing) return `${formatYear(r.start)} \u2013 aujourd'hui`;
  return r.end === null ? formatYear(r.start) : `${formatYear(r.start)} \u2013 ${formatYear(r.end)}`;
}
function relativeLink(from, target) {
  const depth = from.split("/").length - 1;
  const root = depth === 0 ? "." : Array(depth).fill("..").join("/");
  return `${root}/${target}`;
}
var css = `
.folder-timeline .timeline {
  list-style: none;
  margin: 2rem 0;
  padding: 0 0 0 1.5rem;
  border-left: 2px solid var(--lightgray);
  position: relative;
}
.folder-timeline .timeline-item {
  position: relative;
  margin: 0 0 1.5rem 0;
  padding: 0;
}
.folder-timeline .timeline-item::before {
  content: "";
  position: absolute;
  left: calc(-1.5rem - 7px);
  top: 0.35rem;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--secondary);
  border: 2px solid var(--light);
}
.folder-timeline .timeline-range::before {
  border-radius: 6px;
  height: calc(100% - 0.4rem);
  width: 6px;
  left: calc(-1.5rem - 4px);
  border: none;
  opacity: 0.55;
}
.folder-timeline .timeline-year {
  display: block;
  font-weight: 700;
  color: var(--secondary);
  font-size: 0.95rem;
  margin-bottom: 0.2rem;
}
.folder-timeline .timeline-card {
  background: var(--light);
  border: 1px solid var(--lightgray);
  border-radius: 6px;
  padding: 0.5rem 0.8rem;
}
.folder-timeline .timeline-card p {
  margin: 0.3rem 0 0 0;
  color: var(--darkgray);
  font-size: 0.9rem;
}
.folder-timeline .timeline-undated {
  margin-top: 2rem;
}
`;
var FolderTimeline_default = (() => {
  const FolderTimeline = ({ fileData, allFiles }) => {
    const slug = fileData.slug;
    if (!slug.endsWith("/index")) return null;
    const folder = slug.slice(0, slug.lastIndexOf("/"));
    const notes = allFiles.filter((f) => {
      const s = f.slug;
      return s.startsWith(folder + "/") && s !== slug && !s.endsWith("/index");
    });
    const dated = notes.map((f) => ({ f, range: getRange(f.frontmatter) })).filter((x) => x.range !== null).sort(
      (a, b) => a.range.start - b.range.start || (a.range.end ?? a.range.start) - (b.range.end ?? b.range.start)
    );
    const undated = notes.filter((f) => getRange(f.frontmatter) === null);
    if (dated.length === 0) return null;
    return /* @__PURE__ */ jsxs("div", { class: "folder-timeline", children: [
      /* @__PURE__ */ jsx("ol", { class: "timeline", children: dated.map(({ f, range }) => /* @__PURE__ */ jsxs("li", { class: range.end !== null ? "timeline-item timeline-range" : "timeline-item", children: [
        /* @__PURE__ */ jsx("span", { class: "timeline-year", children: formatRange(range) }),
        /* @__PURE__ */ jsxs("div", { class: "timeline-card", children: [
          /* @__PURE__ */ jsx("a", { href: relativeLink(slug, f.slug), class: "internal", children: f.frontmatter?.title }),
          f.description && /* @__PURE__ */ jsx("p", { children: f.description })
        ] })
      ] })) }),
      undated.length > 0 && /* @__PURE__ */ jsxs("div", { class: "timeline-undated", children: [
        /* @__PURE__ */ jsx("h3", { children: "Sans date" }),
        /* @__PURE__ */ jsx("ul", { children: undated.map((f) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: relativeLink(slug, f.slug), class: "internal", children: f.frontmatter?.title }) })) })
      ] })
    ] });
  };
  FolderTimeline.css = css;
  return FolderTimeline;
});

export {
  FolderTimeline_default
};
