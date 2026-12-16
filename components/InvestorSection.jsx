function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

// "Investor Relations": a bordered box with a photo on the left and, on the
// right, the heading, key figures (label, red value + dark unit, small note)
// and a "Know More" link. On phones the heading moves above the photo.
export default function InvestorSection({ block }) {
  const { headingAccent, heading, image, imageAlt, stats = [], linkLabel, linkHref } = block;

  return (
    <section className="investor" aria-label={[headingAccent, heading].filter(Boolean).join(" ") || "Investor Relations"}>
      <div className="inner">
        <div className="box">
          {(headingAccent || heading) && (
            <h2 className="investor-heading">
              {headingAccent ? <span className="accent">{headingAccent}</span> : null}
              {headingAccent && heading ? " " : null}
              {heading}
            </h2>
          )}

          <div className="media">{image ? <img src={image} alt={imageAlt || ""} loading="lazy" /> : <span className="img-fill" />}</div>

          <div className="details">
            {stats.map((s, i) => (
              <div key={i} className="stat">
                {s.label ? <p className="stat-label">{s.label}</p> : null}
                <p className="stat-value">
                  {s.value ? <span className="value">{s.value}</span> : null}
                  {s.value && s.unit ? " " : null}
                  {s.unit ? <span className="unit">{s.unit}</span> : null}
                </p>
                {s.note ? <p className="stat-note">{s.note}</p> : null}
              </div>
            ))}
            {linkLabel && linkHref ? (
              <a className="more" href={linkHref} {...linkProps(linkHref)}>
                {linkLabel}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <style jsx>{`
        .investor {
          padding: 1.25rem 0 3.125rem;
          background: #fff;
          color: #231f20;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
        }
        .inner {
          box-sizing: border-box;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.25rem;
        }

        /* photo spans the left column; heading + figures are centred in the right one */
        .box {
          display: grid;
          grid-template-columns: 47.582% minmax(0, 1fr);
          grid-template-rows: 1fr auto auto 1fr;
          grid-template-areas:
            "media ."
            "media heading"
            "media details"
            "media .";
          border: 1px solid #c7c7c7;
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
          aspect-ratio: 800 / 498;
          object-fit: cover;
          background: #eee;
        }
        .investor-heading {
          grid-area: heading;
          margin: 0;
          padding: 1.5rem 1.25rem 0.5rem 2.1875rem;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.25;
          color: #231f20;
        }
        .accent {
          color: #d7262e;
        }
        .details {
          grid-area: details;
          padding: 0 1.25rem 1.5rem 2.1875rem;
        }

        .stat + .stat {
          margin-top: 2.25rem;
        }
        .stat-label {
          margin: 0.75rem 0 0;
          font-size: 0.8125rem;
          font-weight: 300;
          line-height: 1.4;
          color: #333;
        }
        .stat-value {
          margin: 0.125rem 0 0;
          font-size: 1.125rem;
          font-weight: 400;
          line-height: 1.2;
        }
        .value {
          color: #d7262e;
        }
        .unit {
          color: #231f20;
        }
        .stat-note {
          margin: 0.25rem 0 0;
          font-size: 0.6875rem;
          font-weight: 300;
          color: #333;
        }
        .more {
          display: inline-block;
          margin-top: 0.5rem;
          padding: 0.25rem 0;
          font-size: 0.8125rem;
          font-weight: 500;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: underline;
        }
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        @media (max-width: 767px) {
          .investor {
            padding: 1.25rem 0;
          }
          .box {
            grid-template-columns: 1fr;
            grid-template-rows: auto;
            grid-template-areas:
              "heading"
              "media"
              "details";
          }
          .investor-heading {
            padding: 0.875rem 0.875rem 0.625rem;
            font-size: 1.125rem;
          }
          .media img,
          .img-fill {
            height: auto;
          }
          .details {
            padding: 0.25rem 0.875rem 0.875rem;
          }
          .stat + .stat {
            margin-top: 1.25rem;
          }
          .stat-value {
            font-size: 1.0625rem;
          }
        }
      `}</style>
    </section>
  );
}
