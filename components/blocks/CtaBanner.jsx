import { Fragment } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// A wide photo band with a heading, a line of text and a button (e.g. "ESG Impact Book").
// The title keeps its line breaks. Measured on live /investor-relations.
export default function CtaBanner({ block }) {
  const { accent, heading, title, text, buttonLabel, buttonHref, background } = block;
  return (
    <section className="cta">
      {accent || heading ? (
        <div className="blk-wrap head">
          <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={block.lined !== false} />
        </div>
      ) : null}
      <div className="band" style={background ? { backgroundImage: `url("${background}")` } : undefined}>
        <div className="blk-wrap inner">
          {title ? (
            <h3 className="title">
              {String(title)
                .split("\n")
                .map((l, i) => (
                  <Fragment key={i}>
                    {i > 0 ? <br /> : null}
                    {l}
                  </Fragment>
                ))}
            </h3>
          ) : null}
          {text ? <p className="text">{text}</p> : null}
          {buttonLabel && buttonHref ? (
            <a className="btn" href={buttonHref} {...linkProps(buttonHref)}>
              {buttonLabel}
            </a>
          ) : null}
        </div>
      </div>

      <style jsx>{`
        /* .cta prefix: beats the shared .page .blk-wrap padding on the same element. */
        .cta .head {
          padding-top: 1.875rem;
          padding-bottom: 1rem;
        }
        .band {
          position: relative;
          display: flex;
          align-items: center;
          min-height: 31.25rem;
          margin-top: 0.625rem;
          background-color: #2a2a2a;
          background-size: cover;
          background-position: 50% 0;
        }
        .band::before {
          content: "";
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.3);
        }
        .cta .inner {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          padding-top: 3rem;
          padding-bottom: 3rem;
          text-align: center;
        }
        .title {
          margin: 0 0 1.25rem;
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.4;
          color: #fff;
        }
        .text {
          max-width: 40rem;
          margin: 0 0 1.25rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: #fff;
        }
        .btn {
          display: inline-block;
          padding: 0.625rem 1.25rem;
          border-radius: 2px;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1;
          color: #fff;
          background: #e8002f;
          text-decoration: none;
          transition: all 0.3s ease;
        }
        .btn:hover {
          background: #c8022a;
          font-weight: 700;
          text-decoration: none;
        }
        .btn:focus-visible {
          outline: 2px solid #fff;
          outline-offset: 2px;
        }
      `}</style>
    </section>
  );
}
