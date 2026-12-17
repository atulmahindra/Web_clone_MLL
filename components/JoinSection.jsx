function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

// "Join Our Ignited Minds": a photo running from the left edge of the page,
// with the heading, a line of text, a thin divider and a "Join Us" link beside
// it. On phones the heading moves above the photo.
// Optional: an extra link with an arrow above the divider ("Current Openings" on /life-at-mll),
// and divider: false to leave the line out (/work-with-us).
export default function JoinSection({ block }) {
  const { headingAccent, heading, text, image, imageAlt, linkLabel, linkHref, extraLabel, extraHref, divider = true } = block;

  return (
    <section className="join" aria-label={[headingAccent, heading].filter(Boolean).join(" ") || "Join us"}>
      {(headingAccent || heading) && (
        <h2 className="join-heading">
          {headingAccent ? <span className="accent">{headingAccent}</span> : null}
          {headingAccent && heading ? " " : null}
          {heading}
        </h2>
      )}

      <div className="media">{image ? <img src={image} alt={imageAlt || ""} loading="lazy" /> : <span className="img-fill" />}</div>

      <div className="body">
        {text ? <p className="join-text">{text}</p> : null}
        {extraLabel && extraHref ? (
          <a className="extra" href={extraHref} {...linkProps(extraHref)}>
            {extraLabel}
            <svg viewBox="0 0 18 10" aria-hidden="true">
              <path d="M0 5h16.5M12.5 1l4 4-4 4" />
            </svg>
          </a>
        ) : null}
        {divider !== false ? <span className="divider" aria-hidden="true" /> : null}
        {linkLabel && linkHref ? (
          <a className="more" href={linkHref} {...linkProps(linkHref)}>
            {linkLabel}
          </a>
        ) : null}
      </div>

      <style jsx>{`
        /* photo | heading + text | empty space, as on the live site */
        .join {
          display: grid;
          grid-template-columns: 49.363% 29.383% minmax(0, 1fr);
          grid-template-rows: 1fr auto auto 1fr;
          grid-template-areas:
            "media . ."
            "media heading ."
            "media body ."
            "media . .";
          background: #fff;
          color: #231f20;
          font-family: "Georama", Arial, Helvetica, sans-serif;
        }
        .media {
          grid-area: media;
          min-height: 0;
        }
        .media img,
        .img-fill {
          display: block;
          width: 100%;
          height: 100%;
          aspect-ratio: 1000 / 560;
          object-fit: cover;
          background: #eee;
        }
        /* Type and spacing measured on live (home, /life-at-mll, /work-with-us). */
        .join-heading,
        .body {
          padding-left: max(1.5rem, 2.35vw);
          padding-right: 0;
        }
        .join-heading {
          grid-area: heading;
          margin: 0;
          padding-top: 1.5rem;
          padding-bottom: 1.25rem;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.25;
          color: #231f20;
        }
        .accent {
          color: #e8002f;
        }
        .body {
          grid-area: body;
          padding-bottom: 1.5rem;
        }
        .join-text {
          margin: 0 0 1rem;
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }
        .extra {
          display: inline-flex;
          align-items: center;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 700;
          line-height: 1.1;
          color: #231f20;
          text-decoration: none;
          transition: color 0.4s;
        }
        .extra:hover {
          color: #e8002f;
          text-decoration: none;
        }
        .extra svg {
          width: 0.875rem;
          height: 0.875rem;
          margin-left: 1.375rem;
          fill: none;
          stroke: #e8002f;
          stroke-width: 1.4;
        }
        .extra:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        /* thin grey divider line (Elementor divider: 1px #CCCCCC, 10px above and below) */
        .divider {
          display: block;
          padding: 0.625rem 0;
        }
        .divider::before {
          content: "";
          display: block;
          border-top: 1px solid #cccccc;
        }
        .more {
          display: inline-block;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: none;
        }
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        @media (max-width: 1200px) {
          .join {
            grid-template-columns: 60% minmax(0, 1fr);
            grid-template-areas:
              "media ."
              "media heading"
              "media body"
              "media .";
          }
        }
        @media (max-width: 767px) {
          .join {
            grid-template-columns: 1fr;
            grid-template-rows: auto;
            grid-template-areas:
              "heading"
              "media"
              "body";
          }
          .join-heading,
          .body {
            padding-left: 1.25rem;
            padding-right: 1.25rem;
          }
          .join-heading {
            padding-top: 1.5rem;
            padding-bottom: 1rem;
            font-size: 1.125rem;
            text-align: center;
          }
          .media img,
          .img-fill {
            height: auto;
          }
          .body {
            padding-top: 1.25rem;
            padding-bottom: 2.5rem;
          }
        }
      `}</style>
    </section>
  );
}
