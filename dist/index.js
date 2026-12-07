// src/components/FolderTimeline.tsx
import { jsx, jsxs } from "preact/jsx-runtime";
var PRESENT = /^\s*(present|today|now|ongoing|aujourd|pr[ée]sent|en cours)/i;
var UNKNOWN = /^\s*(unknown|open|inconnu|\.\.\.|…|\?)/i;
function ordinal(n) {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}
function yearPeriod(y) {
  return { start: y, end: y, label: y < 0 ? `${-y} BC` : String(y) };
}
function centuryPeriod(n, bc) {
  const label = `${ordinal(n)} century${bc ? " BC" : ""}`;
  return bc ? { start: -n * 100, end: -n * 100 + 99, label } : { start: (n - 1) * 100 + 1, end: n * 100, label };
}
function decadePeriod(d, bc) {
  const base = Math.floor(d / 10) * 10;
  return bc ? { start: -(base + 9), end: -base, label: `${base}s BC` } : { start: base, end: base + 9, label: `${base}s` };
}
function parsePeriod(raw, kind = "auto") {
  if (raw === void 0 || raw === null || raw === "") return null;
  if (raw instanceof Date) return yearPeriod(raw.getFullYear());
  if (typeof raw === "number") {
    if (kind === "century") return centuryPeriod(Math.abs(raw), raw < 0);
    if (kind === "decade") return decadePeriod(Math.abs(raw), raw < 0);
    return yearPeriod(raw);
  }
  const s = String(raw).trim();
  if (kind !== "auto" && /^-?\d+$/.test(s)) return parsePeriod(parseInt(s, 10), kind);
  let m = s.match(/^(-?\d{1,2})\s*(?:st|nd|rd|th)?\s*(?:c|cent|century)\.?\s*(bc|bce)?$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    return centuryPeriod(Math.abs(n), n < 0 || !!m[2]);
  }
  m = s.match(/^(-?\d{1,4})\s*s\s*(bc|bce)?$/i);
  if (m) {
    const n = parseInt(m[1], 10);
    return decadePeriod(Math.abs(n), n < 0 || !!m[2]);
  }
  m = s.match(/^(\d{1,4})\s*(bc|bce)$/i);
  if (m) return yearPeriod(-parseInt(m[1], 10));
  m = s.match(/-?\d{1,4}/);
  return m ? yearPeriod(parseInt(m[0], 10)) : null;
}
function getEntry(fm) {
  const fromRaw = fm?.from ?? fm?.annee_debut;
  const toRaw = fm?.to ?? fm?.annee_fin;
  const openStart = typeof fromRaw === "string" && UNKNOWN.test(fromRaw);
  const openEnd = typeof toRaw === "string" && UNKNOWN.test(toRaw);
  const now = (/* @__PURE__ */ new Date()).getFullYear();
  const from = openStart ? null : parsePeriod(fromRaw);
  const to = openEnd ? null : typeof toRaw === "string" && PRESENT.test(toRaw) ? { start: now, end: now, label: "present" } : parsePeriod(toRaw);
  if (from && to) {
    let start = from.start;
    let end = to.end;
    if (end < start) [start, end] = [end, start];
    const label = from.label === to.label ? from.label : `${from.label} \u2013 ${to.label}`;
    return { start, end, label, isRange: start !== end, fadeIn: false, fadeOut: false };
  }
  if (from && openEnd) {
    return {
      start: from.start,
      end: Infinity,
      label: `From ${from.label}`,
      isRange: true,
      fadeIn: false,
      fadeOut: true
    };
  }
  if (to && !from) {
    return {
      start: -Infinity,
      end: to.end,
      label: `Before ${to.label}`,
      isRange: true,
      fadeIn: true,
      fadeOut: false
    };
  }
  const single = from ?? (openStart || openEnd ? null : parsePeriod(fm?.year ?? fm?.annee) ?? parsePeriod(fm?.century, "century") ?? parsePeriod(fm?.decade, "decade"));
  if (!single) return null;
  return {
    start: single.start,
    end: single.end,
    label: single.label,
    isRange: single.start !== single.end,
    fadeIn: false,
    fadeOut: false
  };
}
function cmp(a, b) {
  return a === b ? 0 : a < b ? -1 : 1;
}
function relativeLink(from, target) {
  const depth = from.split("/").length - 1;
  const root = depth === 0 ? "." : Array(depth).fill("..").join("/");
  return `${root}/${target}`;
}
var css = `
.folder-timeline .timeline {
  --lane-w: 12px;
  --gutter: calc(var(--lanes, 1) * var(--lane-w) + 0.9rem);
  list-style: none;
  margin: 2rem 0;
  padding: 0 0 0 var(--gutter);
  border-left: 2px solid var(--lightgray);
  position: relative;
}
.folder-timeline .timeline-item {
  position: relative;
  margin: 0;
  padding: 0 0 1.5rem 0;
}
.folder-timeline .timeline-item.is-point::before {
  content: "";
  position: absolute;
  left: calc(-1 * var(--gutter) - 7px);
  top: 0.35rem;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--secondary);
  border: 2px solid var(--light);
}
.folder-timeline .timeline-gutter {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(-1 * var(--gutter) + 0.3rem);
  display: flex;
}
.folder-timeline .lane {
  position: relative;
  width: var(--lane-w);
  height: 100%;
}
.folder-timeline .lane-c0 { --lane-color: var(--secondary); }
.folder-timeline .lane-c1 { --lane-color: var(--tertiary); }
.folder-timeline .lane-c2 { --lane-color: var(--darkgray); }
.folder-timeline .lane-c3 { --lane-color: var(--gray); }
.folder-timeline .lane.seg::before {
  content: "";
  position: absolute;
  left: 4px;
  width: 4px;
  top: 0;
  bottom: 0;
  background: var(--lane-color);
  opacity: 0.7;
}
.folder-timeline .lane.seg-start::before,
.folder-timeline .lane.seg-both::before {
  top: 0.35rem;
  border-top-left-radius: 2px;
  border-top-right-radius: 2px;
}
.folder-timeline .lane.seg-end::before,
.folder-timeline .lane.seg-both::before {
  bottom: 1.5rem;
  border-bottom-left-radius: 2px;
  border-bottom-right-radius: 2px;
}
.folder-timeline .lane.fade-in::before {
  top: 0;
  background: linear-gradient(to bottom, transparent, var(--lane-color));
}
.folder-timeline .lane.fade-out::before {
  bottom: 0;
  background: linear-gradient(to top, transparent, var(--lane-color));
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
.folder-timeline .timeline-end {
  border: none;
  border-top: 1px solid var(--lightgray);
  margin: 2rem 0;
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
    const dated = notes.map((f) => ({ f, e: getEntry(f.frontmatter) })).filter((x) => x.e !== null).sort((a, b) => cmp(a.e.start, b.e.start) || cmp(a.e.end, b.e.end));
    const undated = notes.filter((f) => getEntry(f.frontmatter) === null);
    if (dated.length === 0) return null;
    const n = dated.length;
    const lastRow = dated.map(({ e }, i) => {
      let j = i;
      while (j + 1 < n && dated[j + 1].e.start <= e.end) j++;
      return j;
    });
    const laneFree = [];
    const laneOf = new Array(n).fill(-1);
    dated.forEach(({ e }, i) => {
      if (!e.isRange) return;
      let k = laneFree.findIndex((last) => last < i);
      if (k === -1) {
        k = laneFree.length;
        laneFree.push(-1);
      }
      laneOf[i] = k;
      laneFree[k] = lastRow[i];
    });
    const lanes = Math.max(1, laneFree.length);
    const cells = dated.map(() => new Array(lanes).fill(null));
    dated.forEach(({ e }, i) => {
      if (laneOf[i] === -1) return;
      for (let r = i; r <= lastRow[i]; r++) {
        const first = r === i;
        const last = r === lastRow[i];
        cells[r][laneOf[i]] = {
          part: first && last ? "both" : first ? "start" : last ? "end" : "mid",
          fadeIn: first && e.fadeIn,
          fadeOut: last && e.fadeOut
        };
      }
    });
    return /* @__PURE__ */ jsxs("div", { class: "folder-timeline", children: [
      /* @__PURE__ */ jsx("ol", { class: "timeline", style: `--lanes:${lanes}`, children: dated.map(({ f, e }, i) => /* @__PURE__ */ jsxs("li", { class: e.isRange ? "timeline-item is-range" : "timeline-item is-point", children: [
        /* @__PURE__ */ jsx("div", { class: "timeline-gutter", children: cells[i].map((c, k) => /* @__PURE__ */ jsx(
          "span",
          {
            class: `lane lane-c${k % 4}` + (c ? ` seg seg-${c.part}${c.fadeIn ? " fade-in" : ""}${c.fadeOut ? " fade-out" : ""}` : "")
          }
        )) }),
        /* @__PURE__ */ jsx("span", { class: "timeline-year", children: e.label }),
        /* @__PURE__ */ jsxs("div", { class: "timeline-card", children: [
          /* @__PURE__ */ jsx("a", { href: relativeLink(slug, f.slug), class: "internal", children: f.frontmatter?.title }),
          f.description && /* @__PURE__ */ jsx("p", { children: f.description })
        ] })
      ] })) }),
      undated.length > 0 && /* @__PURE__ */ jsxs("div", { class: "timeline-undated", children: [
        /* @__PURE__ */ jsx("h3", { children: "Undated" }),
        /* @__PURE__ */ jsx("ul", { children: undated.map((f) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: relativeLink(slug, f.slug), class: "internal", children: f.frontmatter?.title }) })) })
      ] }),
      /* @__PURE__ */ jsx("hr", { class: "timeline-end" })
    ] });
  };
  FolderTimeline.css = css;
  return FolderTimeline;
});
export {
  FolderTimeline_default as FolderTimeline
};
