import RichText, { linkProps, renderInline } from "./RichText";
import SectionHeading from "./SectionHeading";

const rem = (px) => `${Number(px) / 16}rem`;

// A list of round icons with a short label, three to a row ("Technology-Enabled Operations").
// The heading is either the two-tone centred heading or a small red title on the left.
// padTop / padBottom (px, optional): the section's own spacing, which differs per page on live.
export default function IconGrid({ block }) {
  const { accent, heading, title, intro, items = [], columns = 3, background, padTop, padBottom } = block;
  const cols = Math.min(6, Math.max(1, Number(columns) || 3));
  const style = {};
  if (background) style.backgroundImage = `url("${background}")`;
  if (padTop !== undefined && padTop !== "") style["--pad-top"] = rem(padTop);
  if (padBottom !== undefined && padBottom !== "") style["--pad-bottom"] = rem(padBottom);
  return (
    <section className={`icon-grid ${background ? "has-bg" : ""}`} style={style}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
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
        /* Measured on live protrucking, ocean-freight and automobile. */
        .icon-grid {
          padding: var(--pad-top, 1.875rem) 0 var(--pad-bottom, 2.8125rem);
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }
        .head {
          margin-bottom: 1.875rem;
        }
        .title {
          margin: 0 0 1.875rem 0.95rem;
          font-size: 1rem;
          font-weight: 700;
          line-height: 1;
          color: #e8002f;
        }
        .ig-intro {
          margin: -0.5625rem 0 1.25rem 0.95rem;
          font-size: 0.8125rem;
          line-height: 1;
          color: #1c1c1c;
          text-align: justify;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 1.125rem 1.875rem;
          margin: 0;
          padding: 0 0.9375rem;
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
          font-size: 0.75rem;
          line-height: 1.5;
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
        /* Live keeps the set number of columns down to 768px, then stacks. */
        @media (max-width: 767px) {
          .grid {
            grid-template-columns: 1fr;
            padding: 0;
          }
          .title,
          .ig-intro {
            margin-left: 0;
          }
          .ig-intro {
            line-height: 1.5;
          }
        }
      `}</style>
    </section>
  );
}
