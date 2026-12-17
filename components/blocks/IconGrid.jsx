import RichText, { linkProps, renderInline } from "./RichText";
import SectionHeading from "./SectionHeading";

// A list of round icons with a short label, three to a row ("Technology-Enabled Operations").
// The heading is either the two-tone centred heading or a small red title on the left.
export default function IconGrid({ block }) {
  const { accent, heading, title, intro, items = [], columns = 3, background } = block;
  const cols = Math.min(6, Math.max(1, Number(columns) || 3));
  return (
    <section className={`icon-grid ${background ? "has-bg" : ""}`} style={background ? { backgroundImage: `url("${background}")` } : undefined}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
          </div>
        ) : null}
        {title ? <h3 className="title">{title}</h3> : null}
        {intro ? (
          <div className="ig-intro">
            <RichText text={intro} />
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {items.map((it, i) => {
            const inner = (
              <>
                {it.icon ? (
                  <span className="icon">
                    <img src={it.icon} alt="" loading="lazy" />
                  </span>
                ) : null}
                <span className="label">
                  {renderInline(it.label)}
                  {it.text ? <span className="sub">{it.text}</span> : null}
                </span>
              </>
            );
            return (
              <li key={i}>
                {it.href ? (
                  <a className="item" href={it.href} {...linkProps(it.href)}>
                    {inner}
                  </a>
                ) : (
                  <div className="item">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <style jsx>{`
        .icon-grid {
          padding: 1.875rem 0 2.5rem;
          background-size: cover;
          background-position: center;
        }
        .icon-grid.has-bg {
          background-color: #ececec;
        }
        .head {
          margin-bottom: 1.5rem;
        }
        .title {
          margin: 0.25rem 0 1.25rem 0.95rem;
          font-size: 1rem;
          font-weight: 600;
          line-height: 1.2;
          color: #e8002f;
        }
        .ig-intro {
          margin: -0.25rem 0 1.25rem 0.15rem;
          font-size: 0.875rem;
          line-height: 1.6;
          color: #202020;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 1.125rem 1.5rem;
          margin: 0;
          padding: 0 0.95rem;
          list-style: none;
        }
        .item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #464646;
          text-decoration: none;
        }
        a.item:hover .label {
          color: #e8002f;
        }
        .icon {
          flex: 0 0 auto;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2.8rem;
          height: 2.8rem;
        }
        .icon img {
          max-width: 100%;
          max-height: 100%;
        }
        .label {
          font-size: 0.8125rem;
          line-height: 1.45;
        }
        .label :global(strong) {
          font-weight: 600;
          color: #202020;
        }
        .sub {
          display: block;
          margin-top: 0.15rem;
          font-size: 0.75rem;
          color: #6a6a6a;
        }
        @media (max-width: 1000px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 560px) {
          .grid {
            grid-template-columns: 1fr;
            padding: 0;
          }
          .title {
            margin-left: 0;
          }
        }
      `}</style>
    </section>
  );
}
