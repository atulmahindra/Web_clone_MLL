import SectionHeading from "./SectionHeading";

// Portrait, name and role, three to a row (Leadership Team).
export default function Profiles({ block }) {
  const { accent, heading, items = [], columns = 3 } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || 3));
  return (
    <section className="profiles">
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={!!block.lined} />
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {items.map((it, i) => (
            <li key={i} className="person">
              {it.image ? <img src={it.image} alt={it.name || ""} loading="lazy" /> : <span className="ph" aria-hidden="true" />}
              <h3 className="name">{it.name}</h3>
              {it.role ? <p className="role">{it.role}</p> : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .profiles {
          padding: 1.875rem 0 3rem;
        }
        .head {
          margin-bottom: 2rem;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 2.5rem 2rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .person {
          text-align: center;
        }
        .person img,
        .ph {
          display: block;
          width: 100%;
          max-width: 18rem;
          aspect-ratio: 1 / 1;
          margin: 0 auto;
          object-fit: cover;
          object-position: top;
          background: #eee;
        }
        .name {
          margin: 1rem 0 0.25rem;
          font-size: 1rem;
          font-weight: 600;
          color: #202020;
        }
        .role {
          margin: 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        @media (max-width: 900px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 520px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </section>
  );
}
