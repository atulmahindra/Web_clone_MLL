import RichText, { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Outlined cards with a round icon, a title and text or check-mark bullets ("Why choose …").
export default function IconCards({ block }) {
  const { accent, heading, intro, items = [], columns = 2, background } = block;
  const cols = Math.min(4, Math.max(1, Number(columns) || 2));
  return (
    <section className={`icon-cards ${background ? "has-bg" : ""}`} style={background ? { backgroundImage: `url("${background}")` } : undefined}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
          </div>
        ) : null}
        {intro ? (
          <div className="ic-intro">
            <RichText text={intro} />
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {items.map((it, i) => (
            <li key={i} className="ic-card">
              <div className="ic-head">
                {it.icon ? (
                  <span className="icon">
                    <img src={it.icon} alt="" loading="lazy" />
                  </span>
                ) : null}
                {it.title ? <h3 className="title">{it.title}</h3> : null}
              </div>
              {it.text ? (
                <div className="text">
                  <RichText text={it.text} bullets="check" />
                </div>
              ) : null}
              {it.linkLabel && it.linkHref ? (
                <a className="more" href={it.linkHref} {...linkProps(it.linkHref)}>
                  {it.linkLabel}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .icon-cards {
          padding: 1.25rem 0 2.5rem;
          background-size: cover;
          background-position: center;
        }
        .icon-cards.has-bg {
          padding-top: 2.5rem;
          padding-bottom: 3.1rem;
          background-color: #ececec;
        }
        .head {
          margin-bottom: 0.9rem;
        }
        .ic-intro {
          margin: 0 0 1.25rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: center;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 1.25rem 0.875rem;
          margin: 0;
          padding: 0 0.45rem;
          list-style: none;
        }
        .ic-card {
          min-height: 12.9rem;
          padding: 0.625rem 0.94rem 1.25rem;
          border: 1px solid #8f8f8f;
          background: rgba(255, 255, 255, 0.55);
        }
        .ic-head {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.9rem;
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
        .title {
          margin: 0;
          font-size: 0.875rem;
          font-weight: 600;
          line-height: 1.5;
          color: #464646;
        }
        .text {
          font-size: 0.8125rem;
          line-height: 1.45;
          color: #464646;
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
        @media (max-width: 1000px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
        }
        @media (max-width: 767px) {
          .grid {
            grid-template-columns: 1fr;
            padding: 0;
          }
          .ic-card {
            min-height: 0;
          }
        }
      `}</style>
    </section>
  );
}
