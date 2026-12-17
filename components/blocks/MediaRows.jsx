import RichText, { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Photo and text side by side, swapping sides on every row; odd rows sit on the grey texture.
// "plain": one white row, wide photo + narrow text, no divider (the regional-distribution map).
export default function MediaRows({ block }) {
  const { accent, heading, items = [], background, plain } = block;
  return (
    <section className={`media-rows ${plain ? "is-plain" : ""}`}>
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
        </div>
      ) : null}
      {items.map((it, i) => {
        const flip = !plain && i % 2 === 1;
        return (
          <div
            key={i}
            id={it.anchor || undefined}
            className={`row ${plain ? "plain" : flip ? "flip" : "tinted"}`}
            style={!plain && !flip && background ? { backgroundImage: `url("${background}")` } : undefined}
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
        /* Measured on the live industry pages (automobile, pharmaceutical, b2b-express). */
        .media-rows .head {
          padding-top: 1.25rem;
          padding-bottom: 1.625rem;
        }
        .row {
          padding: 1.875rem 0;
          /* The live texture is an 80px tile, repeated at its own size. */
          background-repeat: repeat;
          background-position: 0 0;
        }
        .row.flip {
          border: 1px dashed #464646;
        }
        .row-inner {
          display: grid;
          grid-template-columns: 1fr 1fr;
          align-items: stretch;
        }
        /* The divider belongs to the photo column, so it runs the full height of the row. */
        .media {
          display: flex;
          align-items: center;
          padding-right: 1.625rem;
          border-right: 2px solid #7a7979;
        }
        .media img {
          display: block;
          width: 100%;
          height: auto;
        }
        .body {
          padding-left: 1.25rem;
        }
        .row.flip .media {
          order: 2;
          padding: 0 0.6875rem 0 0.9375rem;
          border-right: 0;
          border-left: 2px solid #7a7979;
        }
        .row.flip .body {
          padding: 0 0.9375rem 0 0.3125rem;
        }
        .media-rows .row.plain {
          padding: 0;
        }
        .media-rows .row.plain .row-inner {
          padding: 0;
          grid-template-columns: 58.75% 41.25%;
          align-items: start;
        }
        .row.plain .media,
        .row.plain .body {
          padding: 0 0.9375rem;
          border: 0;
        }
        .title {
          margin: 0 0 0.625rem;
          font-size: 1.625rem;
          font-weight: 700;
          line-height: 1;
          color: #000;
        }
        .text {
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        /* Prefixed with .media-rows so these beat RichText's own scoped defaults. */
        .media-rows .text :global(p),
        .media-rows .text :global(li) {
          text-align: justify;
        }
        .media-rows .text :global(p + ul) {
          margin-top: 2.1875rem;
        }
        .media-rows .text :global(ul) {
          padding-bottom: 1.25rem;
        }
        .media-rows .text :global(li) {
          margin-bottom: 0.5rem;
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
          .row-inner,
          .media-rows .row.plain .row-inner {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
          .media,
          .row.flip .media {
            order: 0;
            padding: 0;
            border: 0;
          }
          .body,
          .row.flip .body {
            padding: 1rem 0 0;
            border-top: 2px solid #7a7979;
          }
          .row.plain .body {
            border-top: 0;
          }
          .title {
            font-size: 1.375rem;
          }
        }
      `}</style>
    </section>
  );
}
