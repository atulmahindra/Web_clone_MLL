import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Portrait cards, three to a row (Leadership Team). Measured on live: grey cards that turn white
// with a shadow on hover while the portrait zooms in; each one links to that person's profile.
export default function Profiles({ block }) {
  const { accent, heading, items = [], columns = 3 } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || 3));
  return (
    <section className="profiles">
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={!!block.lined} />
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {items.map((it, i) => {
            const pic = it.image ? <img src={it.image} alt="" loading="lazy" /> : <span className="ph" />;
            return (
              <li key={i} className="person">
                {it.href ? (
                  <a className="pic" href={it.href} {...linkProps(it.href)} tabIndex={-1} aria-hidden="true">
                    {pic}
                  </a>
                ) : (
                  <span className="pic" aria-hidden="true">
                    {pic}
                  </span>
                )}
                <h3 className="name">
                  {it.href ? (
                    <a href={it.href} {...linkProps(it.href)}>
                      {it.name}
                    </a>
                  ) : (
                    it.name
                  )}
                </h3>
                {it.role ? <p className="role">{it.role}</p> : null}
              </li>
            );
          })}
        </ul>
      </div>

      <style jsx>{`
        .profiles {
          padding: 1.75rem 0 2.5rem;
        }
        .head {
          margin-bottom: 3rem;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 2.5rem 1.875rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .person {
          padding-bottom: 1rem;
          background: #f8f8f8;
          text-align: left;
          transition: all 0.3s;
        }
        .person:hover,
        .person:focus-within {
          background: #fff;
          box-shadow: 0 0 17px 0 rgba(0, 0, 0, 0.23);
        }
        .pic {
          display: block;
          overflow: hidden;
        }
        .pic img,
        .ph {
          display: block;
          width: 100%;
          aspect-ratio: 37 / 35;
          object-fit: cover;
          object-position: top;
          background: #eee;
          transition: transform 0.5s;
        }
        .person:hover .pic img {
          transform: scale(1.1);
        }
        .name {
          margin: 0;
          padding: 0.9375rem 0.625rem 0 0.9375rem;
          font-size: 0.8125rem;
          font-weight: 700;
          line-height: 1.5;
          color: #464646;
        }
        .name a {
          color: inherit;
          text-decoration: none;
        }
        .name a:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        .role {
          margin: 0;
          padding: 0 0.9375rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        /* Live keeps three across down to 768px. */
        @media (max-width: 767px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 520px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .pic img {
            transition: none;
          }
          .person:hover .pic img {
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
