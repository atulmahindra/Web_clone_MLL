import RichText, { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// A heading (red lead-in + dark text) with paragraphs, bullets and an optional button.
export default function TextBlock({ block }) {
  const { accent, heading, align = "center", lined, stacked, size = "md", text, buttonLabel, buttonHref, background, anchor, gap } = block;
  // gap: px between the heading and the text; live varies it from page to page (20 by default).
  const hasGap = gap !== undefined && gap !== null && gap !== "" && !Number.isNaN(Number(gap));
  const hasText = Boolean(text && text.trim());
  return (
    <section
      id={anchor || undefined}
      className={`text-block ${hasText ? "" : "heading-only"} ${background ? "has-bg" : ""}`}
      style={{
        backgroundImage: background ? `url("${background}")` : undefined,
        "--head-gap": hasGap ? `${Number(gap) / 16}rem` : undefined,
      }}
    >
      <div className="blk-wrap">
        <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} align={align} lined={lined} stacked={stacked} size={size} />
        {hasText ? (
          <div className="body">
            <RichText text={text} />
          </div>
        ) : null}
        {buttonLabel && buttonHref ? (
          <p className={`btn-row ${align === "left" ? "left" : ""}`}>
            <a className="btn" href={buttonHref} {...linkProps(buttonHref)}>
              {buttonLabel}
            </a>
          </p>
        ) : null}
      </div>

      <style jsx>{`
        .text-block {
          padding: 1.875rem 0 1.25rem;
          background-size: cover;
          background-position: center;
        }
        .text-block.heading-only {
          padding: 1.25rem 0 1.5rem;
        }
        .text-block.has-bg {
          padding: 2.5rem 0;
        }
        .body {
          margin-top: var(--head-gap, 1.25rem);
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }
        .btn-row {
          margin: 1.5rem 0 0;
          text-align: center;
        }
        .btn-row.left {
          text-align: left;
        }
        .btn {
          display: inline-block;
          padding: 0.6rem 1.5rem;
          font-size: 0.8125rem;
          font-weight: 600;
          color: #fff;
          background: #e8002f;
          text-decoration: none;
          transition: background-color 0.2s ease;
        }
        .btn:hover {
          background: #c00027;
        }
        .btn:focus-visible {
          outline: 2px solid #202020;
          outline-offset: 2px;
        }
        @media (max-width: 767px) {
          .body {
            text-align: left;
          }
        }
      `}</style>
    </section>
  );
}
