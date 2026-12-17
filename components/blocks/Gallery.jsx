import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Pictures in a row, each with an optional title (e.g. container types, network maps, timelines).
export default function Gallery({ block }) {
  const { accent, heading, title, items = [], columns } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || Math.min(items.length, 3) || 1));
  if (!items.length) return null;
  return (
    <section className={`gallery ${cols === 1 ? "single" : ""}`}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
          </div>
        ) : null}
        {title ? <h3 className="g-title">{title}</h3> : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {items.map((it, i) => (
            <li key={i}>
              {it.title ? <h4 className="cap">{it.title}</h4> : null}
              {it.href && !it.linkLabel ? (
                <a href={it.href} {...linkProps(it.href)}>
                  <img src={it.image} alt={it.alt || it.title || ""} loading="lazy" />
                </a>
              ) : (
                <img src={it.image} alt={it.alt || it.title || ""} loading="lazy" />
              )}
              {it.href && it.linkLabel ? (
                <a className="btn" href={it.href} {...linkProps(it.href)}>
                  {it.linkLabel}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .gallery {
          padding: 1.25rem 0 1.875rem;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .g-title {
          margin: 0 0 1.25rem;
          font-size: 1.25rem;
          font-weight: 600;
          color: #e8002f;
          text-align: center;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 1.5rem 1.9rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .grid li {
          text-align: center;
        }
        .cap {
          margin: 0 0 0.9rem;
          font-size: 1rem;
          font-weight: 600;
          color: #202020;
        }
        img {
          display: block;
          max-width: 100%;
          height: auto;
          margin: 0 auto;
        }
        .btn {
          display: inline-block;
          margin-top: 1rem;
          padding: 0.55rem 1.4rem;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #fff;
          background: #e8002f;
          text-decoration: none;
        }
        .btn:hover {
          background: #c00027;
        }
        .btn:focus-visible {
          outline: 2px solid #202020;
          outline-offset: 2px;
        }
        @media (max-width: 767px) {
          .grid {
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
