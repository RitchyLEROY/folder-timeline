import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"

/**
 * Frise chronologique verticale, affichée sur les pages de dossier.
 *
 * Champs du frontmatter lus dans chaque note du dossier :
 *   annee: 1737                         année unique (négatif accepté : -300)
 *   annee_debut: 1849 / annee_fin: 2013 plage de dates
 *   annee_fin: aujourd'hui              plage ouverte (today, present, now, en cours)
 * Replis : `year`, puis l'année de `date`.
 */

type Range = { start: number; end: number | null; ongoing: boolean }

const ONGOING = /^\s*(aujourd|today|pr[ée]sent|now|en cours)/i

function parseYear(raw: any): number | null {
  if (raw === undefined || raw === null || raw === "") return null
  if (raw instanceof Date) return raw.getFullYear()
  if (typeof raw === "number") return raw
  const m = String(raw).match(/-?\d{1,4}/)
  return m ? parseInt(m[0], 10) : null
}

function getRange(fm: any): Range | null {
  const start = parseYear(fm?.annee_debut ?? fm?.annee ?? fm?.year ?? fm?.date)
  if (start === null) return null
  const rawEnd = fm?.annee_fin
  if (typeof rawEnd === "string" && ONGOING.test(rawEnd)) {
    // année de la dernière génération du site
    return { start, end: new Date().getFullYear(), ongoing: true }
  }
  const end = parseYear(rawEnd)
  return { start, end: end !== null && end !== start ? end : null, ongoing: false }
}

function formatYear(y: number): string {
  return y < 0 ? `${Math.abs(y)} av. J.-C.` : String(y)
}

function formatRange(r: Range): string {
  if (r.ongoing) return `${formatYear(r.start)} – aujourd'hui`
  return r.end === null ? formatYear(r.start) : `${formatYear(r.start)} – ${formatYear(r.end)}`
}

/** Lien relatif depuis la page courante vers `target` (les deux sont des slugs). */
function relativeLink(from: string, target: string): string {
  const depth = from.split("/").length - 1
  const root = depth === 0 ? "." : Array(depth).fill("..").join("/")
  return `${root}/${target}`
}

const css = `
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
`

export default (() => {
  const FolderTimeline: QuartzComponent = ({ fileData, allFiles }) => {
    const slug = fileData.slug as string

    // Uniquement sur les pages de dossier ("dossier/index").
    if (!slug.endsWith("/index")) return null
    const folder = slug.slice(0, slug.lastIndexOf("/"))

    const notes = allFiles.filter((f) => {
      const s = f.slug as string
      return s.startsWith(folder + "/") && s !== slug && !s.endsWith("/index")
    })

    const dated = notes
      .map((f) => ({ f, range: getRange(f.frontmatter) }))
      .filter((x): x is { f: (typeof notes)[number]; range: Range } => x.range !== null)
      .sort(
        (a, b) =>
          a.range.start - b.range.start ||
          (a.range.end ?? a.range.start) - (b.range.end ?? b.range.start),
      )
    const undated = notes.filter((f) => getRange(f.frontmatter) === null)

    // Aucune note datée dans ce dossier : rien à afficher.
    if (dated.length === 0) return null

    return (
      <div class="folder-timeline">
        <ol class="timeline">
          {dated.map(({ f, range }) => (
            <li class={range.end !== null ? "timeline-item timeline-range" : "timeline-item"}>
              <span class="timeline-year">{formatRange(range)}</span>
              <div class="timeline-card">
                <a href={relativeLink(slug, f.slug as string)} class="internal">
                  {f.frontmatter?.title}
                </a>
                {f.description && <p>{f.description}</p>}
              </div>
            </li>
          ))}
        </ol>

        {undated.length > 0 && (
          <div class="timeline-undated">
            <h3>Sans date</h3>
            <ul>
              {undated.map((f) => (
                <li>
                  <a href={relativeLink(slug, f.slug as string)} class="internal">
                    {f.frontmatter?.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  FolderTimeline.css = css
  return FolderTimeline
}) satisfies QuartzComponentConstructor
