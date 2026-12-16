function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

// "Connect With Us": centred heading over a patterned background and a row of
// white cards, each with a round icon, a title and either an e-mail link or a
// red button. Cards get a soft shadow on hover.
export default function ConnectSection({ block }) {
  const { headingAccent, heading, background, items = [] } = block;

  return (
    <section
      className="connect"
      aria-label={[headingAccent, heading].filter(Boolean).join(" ") || "Connect with us"}
      style={background ? { backgroundImage: `url("${background}")` } : undefined}
    >
      <div className="inner">
        {(headingAccent || heading) && (
          <h2 className="connect-heading">
            {headingAccent ? <span className="accent">{headingAccent}</span> : null}
            {headingAccent && heading ? " " : null}
            {heading}
          </h2>
        )}

        <ul className="contact-list">
          {items.map((it, i) => (
            <li key={i} className="contact">
              {it.icon ? <img className="contact-icon" src={it.icon} alt="" width="50" height="50" loading="lazy" /> : null}
              {it.title ? <h3 className="contact-title">{it.title}</h3> : null}
              {it.email ? (
                <a className="contact-email" href={`mailto:${it.email}`}>
                  {it.email}
                </a>
              ) : null}
              {it.buttonLabel && it.buttonHref ? (
                <a className="contact-button" href={it.buttonHref} {...linkProps(it.buttonHref)}>
                  {it.buttonLabel}
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .connect {
          padding: 3.125rem 0 3.75rem;
          background-color: #f1f1f1;
          background-position: top center;
          background-repeat: no-repeat;
          background-size: cover;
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
        .connect-heading {
          margin: 0 0 1.25rem;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.25;
          text-align: center;
          color: #231f20;
        }
        .accent {
          color: #d7262e;
        }

        .contact-list {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 1.25rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .contact {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 1.875rem 1rem 1.5rem;
          text-align: center;
          background: #fff;
          transition: box-shadow 0.3s ease;
        }
        .contact:hover,
        .contact:focus-within {
          box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
        }
        .contact-icon {
          display: block;
          width: 2.875rem;
          height: 2.875rem;
          margin-bottom: 0.625rem;
        }
        /* a line break typed in the title is kept */
        .contact-title {
          margin: 0;
          font-size: 0.875rem;
          font-weight: 400;
          line-height: 1.35;
          white-space: pre-line;
          color: #231f20;
        }
        .contact-email {
          margin-top: 0.75rem;
          font-size: 0.8125rem;
          font-weight: 300;
          color: #e8002f;
          text-decoration: none;
          overflow-wrap: anywhere;
        }
        .contact-email:hover {
          text-decoration: underline;
        }
        .contact-button {
          margin-top: 0.375rem;
          padding: 0.75rem 1.25rem 0.6875rem 1rem;
          font-size: 0.75rem;
          line-height: 1;
          color: #fff;
          background: #d7262e;
          text-decoration: none;
          transition: background 0.2s ease;
        }
        .contact-button:hover {
          background: #b81e25;
          text-decoration: none;
        }
        .contact-email:focus-visible,
        .contact-button:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        @media (max-width: 1024px) {
          .contact-list {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 560px) {
          .connect {
            padding: 2.5rem 0;
          }
          .connect-heading {
            font-size: 1.125rem;
          }
          .contact-list {
            grid-template-columns: 1fr;
            gap: 0.875rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .contact,
          .contact-button {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
