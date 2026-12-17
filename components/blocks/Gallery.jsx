import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Pictures in a row, each with an optional title (e.g. container types, network maps, timelines).
export default function Gallery({ block }) {
  const { accent, heading, title, items = [], columns } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || Math.min(items.length, 3) || 1));
  if (!items.length) return null;
  // Captions, pictures and buttons each get their own row (as on live), so pictures line up
  // even when one caption wraps onto two lines.
  const hasCaps = items.some((it) => it.title);
  const hasBtns = items.some((it) => it.href && it.linkLabel);
  const rows = 1 + (hasCaps ? 1 : 0) + (hasBtns ? 1 : 0);
  return (
    <section className={`gallery ${cols === 1 ? "single" : ""} ${cols === 2 ? "pair" : ""}`}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
          </div>
        ) : null}
        {title ? <h3 className="g-title">{title}</h3> : null}
        <ul className="grid" style={{ "--cols": cols, "--rows": rows }}>
          {items.map((it, i) => (
            <li key={i}>
              {hasCaps ? it.title ? <h4 className="cap">{it.title}</h4> : <span className="cap" /> : null}
              {it.href && !it.linkLabel ? (
                <a className="pic" href={it.href} {...linkProps(it.href)}>
                  <img src={it.image} alt={it.alt || it.title || ""} loading="lazy" />
                </a>
              ) : (
                <span className="pic">
                  <img src={it.image} alt={it.alt || it.title || ""} loading="lazy" />
                </span>
              )}
              {hasBtns ? (
                it.href && it.linkLabel ? (
                  <a className="btn" href={it.href} {...linkProps(it.href)}>
                    {it.linkLabel}
                  </a>
                ) : (
                  <span />
                )
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        /* Measured on live ocean-freight (map, container variants) and sustainability. */
        .gallery {
          padding: 0 0 1.25rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .g-title {
          margin: 0 0 2.125rem;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1;
          color: #e8002f;
          text-align: center;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 0.9375rem 1.875rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .grid li {
          display: grid;
          grid-row: span var(--rows);
          grid-template-rows: subgrid;
          row-gap: 0;
          text-align: center;
        }
        /* Two pictures: quarter-width cells, centred as a pair (live sustainability). */
        .pair .grid {
          grid-template-columns: repeat(2, calc((100% + 1.875rem) / 4 - 1.875rem));
          justify-content: center;
        }
        .cap {
          margin: 0 0 0.9375rem;
          font-size: 1rem;
          font-weight: 700;
          line-height: 1;
          color: #020101;
          align-self: end;
        }
        .pic {
          display: block;
        }
        img {
          display: block;
          max-width: 100%;
          height: auto;
          margin: 0 auto;
        }
        .btn {
          display: block;
          margin-top: 1.25rem;
          padding: 0.625rem 1.25rem;
          border-radius: 2px;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1;
          color: #fff;
          background: #e8002f;
          text-decoration: none;
          transition: all 0.3s ease;
        }
        .btn:hover {
          background: #c8022a;
          font-weight: 700;
          text-decoration: none;
        }
        .btn:focus-visible {
          outline: 2px solid #202020;
          outline-offset: 2px;
        }
        @media (max-width: 767px) {
          .grid,
          .pair .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 480px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
