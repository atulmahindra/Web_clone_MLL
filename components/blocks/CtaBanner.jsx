import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// A wide photo band with a heading, a line of text and a button (e.g. "ESG Impact Book").
export default function CtaBanner({ block }) {
  const { accent, heading, title, text, buttonLabel, buttonHref, background } = block;
  return (
    <section className="cta">
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading accent={accent} heading={heading} lined={block.lined !== false} />
        </div>
      ) : null}
      <div className="band" style={background ? { backgroundImage: `url("${background}")` } : undefined}>
        <div className="blk-wrap inner">
          {title ? <h3 className="title">{title}</h3> : null}
          {text ? <p className="text">{text}</p> : null}
          {buttonLabel && buttonHref ? (
            <a className="btn" href={buttonHref} {...linkProps(buttonHref)}>
              {buttonLabel}
            </a>
          ) : null}
        </div>
      </div>

      <style jsx>{`
        .head {
          padding-top: 1.25rem;
          padding-bottom: 1.5rem;
        }
        .band {
          display: flex;
          align-items: center;
          min-height: 26rem;
          background-color: #2a2a2a;
          background-size: cover;
          background-position: center;
        }
        .inner {
          width: 100%;
          padding-top: 3rem;
          padding-bottom: 3rem;
        }
        .title {
          max-width: 30rem;
          margin: 0 0 1rem;
          font-size: 1.75rem;
          font-weight: 600;
          line-height: 1.25;
          color: #fff;
        }
        .text {
          max-width: 30rem;
          margin: 0 0 1.5rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: #fff;
        }
        .btn {
          display: inline-block;
          padding: 0.65rem 1.5rem;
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
          outline: 2px solid #fff;
          outline-offset: 2px;
        }
      `}</style>
    </section>
  );
}
