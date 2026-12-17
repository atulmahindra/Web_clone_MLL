import SectionHeading from "./SectionHeading";

// Grey band of big red figures ("20+ million" / "sq. ft. of Warehousing Space").
export default function StatsBand({ block }) {
  const { items = [], background, accent, heading } = block;
  return (
    <section
      className="stats"
      style={background ? { backgroundImage: `url("${background}")` } : undefined}
      aria-label={[accent, heading].filter(Boolean).join(" ") || "Key figures"}
    >
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="stats-head">
            <SectionHeading accent={accent} heading={heading} lined={!!block.lined} />
          </div>
        ) : null}
        <ul className="stats-list">
          {items.map((it, i) => (
            <li key={i}>
              <span className="value">{it.value}</span>
              <span className="label">{it.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .stats {
          background-color: #ececec;
          background-size: cover;
          background-position: center;
          padding: 2.4rem 0 3.4rem;
        }
        .stats-head {
          margin-bottom: 1.5rem;
        }
        .stats-list {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-evenly;
          gap: 1.5rem 2rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .stats-list li {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .value {
          font-size: 1.875rem;
          font-weight: 600;
          line-height: 1;
          color: #e8002f;
        }
        .label {
          margin-top: 0.4rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.6;
          color: #202020;
        }
        @media (max-width: 767px) {
          .stats {
            padding: 1.75rem 0 2rem;
          }
          .stats-list {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 1.5rem 1rem;
          }
          .value {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </section>
  );
}
