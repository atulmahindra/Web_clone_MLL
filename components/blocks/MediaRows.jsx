import RichText, { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Photo and text side by side, swapping sides on every row; odd rows sit on the grey texture.
export default function MediaRows({ block }) {
  const { accent, heading, items = [], background } = block;
  return (
    <section className="media-rows">
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
        </div>
      ) : null}
      {items.map((it, i) => {
        const flip = i % 2 === 1;
        return (
          <div
            key={i}
            id={it.anchor || undefined}
            className={`row ${flip ? "flip" : "tinted"}`}
            style={!flip && background ? { backgroundImage: `url("${background}")` } : undefined}
          >
            <div className="blk-wrap row-inner">
              <div className="media">{it.image ? <img src={it.image} alt={it.imageAlt || ""} loading="lazy" /> : null}</div>
              <div className="body">
                {it.title ? <h3 className="title">{it.title}</h3> : null}
                <div className="text">
                  <RichText text={it.text} />
                </div>
                {it.linkLabel && it.linkHref ? (
                  <a className="more" href={it.linkHref} {...linkProps(it.linkHref)}>
                    {it.linkLabel}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}

      <style jsx>{`
        .head {
          padding-top: 1.25rem;
          padding-bottom: 1.85rem;
        }
        .row {
          padding: 1.875rem 0;
          background-size: cover;
          background-position: center;
        }
        .row.tinted {
          background-color: #ececec;
        }
        .row.flip {
          border-top: 1px dashed #8a8a8a;
          border-bottom: 1px dashed #8a8a8a;
        }
        .row-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: stretch;
        }
        .media img {
          display: block;
          width: 100%;
          height: 100%;
          min-height: 18rem;
          max-height: 22rem;
          object-fit: cover;
        }
        .body {
          margin-left: 0.75rem;
          padding: 0 0 0 1.25rem;
          border-left: 2px solid #8a8a8a;
        }
        .row.flip .media {
          order: 2;
        }
        .row.flip .body {
          margin: 0 1rem 0 0;
          padding: 0 1.25rem 0 0.3rem;
          border-left: 0;
          border-right: 2px solid #8a8a8a;
        }
        .title {
          margin: 0 0 0.6rem;
          font-size: 1.75rem;
          font-weight: 600;
          line-height: 1.2;
          color: #111;
        }
        .text {
          font-size: 0.8125rem;
          line-height: 1.6;
          color: #464646;
        }
        .text :global(p:first-child) {
          margin-bottom: 1.75em;
        }
        .text :global(li) {
          margin-bottom: 0.55em;
        }
        .more {
          display: inline-block;
          margin-top: 0.75rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: underline;
        }
        @media (max-width: 767px) {
          .row-inner {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
          .row.flip .media {
            order: 0;
          }
          .media img {
            min-height: 0;
            height: auto;
            aspect-ratio: 16 / 10;
          }
          .body,
          .row.flip .body {
            margin: 0;
            padding: 1rem 0 0;
            border: 0;
            border-top: 2px solid #8a8a8a;
          }
          .title {
            font-size: 1.375rem;
          }
        }
      `}</style>
    </section>
  );
}
