import { Fragment } from "react";
import { renderInline } from "./RichText";

// A story, blog post or profile page, as on live's detail pages:
//   variant "story"   (customer stories, blogs): "< Back", a wide picture, the title, then the text;
//   variant "profile" (employee stories, leadership): the portrait beside name, role, title and text.
// The text uses the admin's plain-text format (see RichText), plus a picture on a line of its own:
//   ![description](https://…/picture.jpg)
function Body({ text = "" }) {
  const parts = String(text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.map((part, i) => {
    const pic = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(part);
    if (pic) {
      return (
        <figure key={i} className="ar-pic">
          <img src={pic[2]} alt={pic[1]} loading="lazy" />
        </figure>
      );
    }
    if (part.startsWith("### ")) return <h2 key={i}>{renderInline(part.slice(4))}</h2>;
    const lines = part.split("\n");
    if (lines.every((l) => /^- /.test(l))) {
      return (
        <ul key={i}>
          {lines.map((l, j) => (
            <li key={j}>{renderInline(l.slice(2))}</li>
          ))}
        </ul>
      );
    }
    return (
      <p key={i}>
        {lines.map((l, j) => (
          <Fragment key={j}>
            {j > 0 ? <br /> : null}
            {renderInline(l)}
          </Fragment>
        ))}
      </p>
    );
  });
}

export default function Article({ block }) {
  const { variant = "story", backLabel = "< Back", backHref, image, imageAlt = "", title, subtitle, heading, text } = block;
  const profile = variant === "profile";
  return (
    <article className={`ar ${profile ? "profile" : "story"}`}>
      <div className="ar-wrap">
        {backHref ? (
          <a className="ar-back" href={backHref}>
            {backLabel}
          </a>
        ) : null}

        {profile ? (
          <div className="ar-profile">
            {image ? (
              <div className="ar-photo">
                <img src={image} alt={imageAlt || title || ""} />
              </div>
            ) : null}
            <div className="ar-main">
              {title ? <h1 className="ar-name">{title}</h1> : null}
              {subtitle ? <p className="ar-role">{subtitle}</p> : null}
              <hr className="ar-rule" />
              {heading ? <p className="ar-heading">{heading}</p> : null}
              <div className="ar-text">
                <Body text={text} />
              </div>
            </div>
          </div>
        ) : (
          <>
            {image ? (
              <div className="ar-hero">
                <img src={image} alt={imageAlt} />
              </div>
            ) : null}
            {title ? <h1 className="ar-title">{title}</h1> : null}
            <hr className="ar-rule" />
            <div className="ar-text">
              <Body text={text} />
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        .ar {
          /* The site logo hangs 130px down from the 45px header bar: start below it. */
          padding: 6.25rem 0 3.5rem;
          background: #fff;
        }
        .ar-wrap {
          box-sizing: border-box;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 15px;
        }
        .ar-back {
          display: inline-block;
          margin: 0 0 1.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: #e8002f;
        }
        .ar-back:hover {
          text-decoration: none;
          color: #c8022a;
        }
        .ar-hero {
          margin: 0 0 2rem;
          line-height: 0;
        }
        .ar-hero img {
          display: block;
          width: 100%;
          height: auto;
        }
        .ar-title,
        .ar-name {
          margin: 0;
          font-size: 1.75rem;
          font-weight: 700;
          line-height: 1.3;
          color: #202020;
        }
        .ar-rule {
          width: 3.75rem;
          height: 3px;
          margin: 1rem 0 1.5rem;
          border: 0;
          background: #e8002f;
        }
        .ar-role {
          margin: 0.375rem 0 0;
          font-size: 1rem;
          color: #e8002f;
        }
        .ar-heading {
          margin: 0 0 1rem;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.4;
          color: #202020;
        }
        .ar-profile {
          display: grid;
          grid-template-columns: minmax(0, 23.75rem) minmax(0, 1fr);
          gap: 2.5rem;
          align-items: start;
        }
        .ar-photo {
          line-height: 0;
        }
        .ar-photo img {
          display: block;
          width: 100%;
          height: auto;
        }
        .ar-text {
          font-size: 0.9375rem;
          line-height: 1.7;
          color: #464646;
        }
        .ar-text :global(p) {
          margin: 0 0 1em;
          text-align: justify;
        }
        .ar-text :global(h2) {
          margin: 2rem 0 0.75rem;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.4;
          color: #202020;
        }
        .ar-text :global(h2:first-child) {
          margin-top: 0;
        }
        .ar-text :global(ul) {
          margin: 0 0 1em;
          padding-left: 1.25em;
        }
        .ar-text :global(li) {
          margin: 0 0 0.5em;
        }
        .ar-text :global(strong) {
          font-weight: 600;
          color: #202020;
        }
        .ar-text :global(a) {
          color: #e8002f;
        }
        .ar-text :global(.ar-pic) {
          margin: 1.5rem 0;
          line-height: 0;
        }
        .ar-text :global(.ar-pic img) {
          max-width: 100%;
          height: auto;
        }
        .ar-text > :global(:last-child) {
          margin-bottom: 0;
        }
        @media (max-width: 800px) {
          .ar {
            padding-top: 5.5rem;
          }
          .ar-profile {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .ar-photo {
            max-width: 23.75rem;
          }
          .ar-title,
          .ar-name {
            font-size: 1.5rem;
          }
          .ar-text :global(p) {
            text-align: left;
          }
        }
      `}</style>
    </article>
  );
}
