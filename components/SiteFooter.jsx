"use client";

const SOCIAL = [
  {
    label: "X",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#fff" d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3l7.3-8.4L2 2h6.5l4.4 5.8L18.9 2z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#fff" />
        <path fill="#222120" d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.6V14h2.7v8z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="0" y="0" width="24" height="24" rx="2" fill="#fff" />
        <rect x="4.5" y="9" width="3" height="10.5" fill="#222120" />
        <circle cx="6" cy="5.6" r="1.8" fill="#222120" />
        <path fill="#222120" d="M10 9h2.9v1.4c.4-.8 1.4-1.6 3-1.6 3.1 0 3.6 2 3.6 4.7v5.5h-3v-4.9c0-1.2 0-2.7-1.6-2.7s-1.9 1.3-1.9 2.6v5h-3z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    icon: (
      <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="12" cy="12" r="4.5" fill="none" stroke="#fff" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="#fff" />
      </svg>
    ),
  },
];

export default function SiteFooter({ footer }) {
  const socialIcon = (label) => SOCIAL.find((x) => x.label === label)?.icon ?? label;
  return (
    <>
      <footer className="footer">
        <div className="footer-columns">
          {footer.columns.map((col) => (
            <div key={col.title} className="footer-col">
              <h4>{col.title}</h4>
              <ul>
                {col.links.map((l) => (
                  <li key={l.label}><a href={l.href}>{l.label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <a href="#" className="footer-logo" aria-label="Home">
            <img src={footer.logo} alt="Logo" height="44" />
          </a>
          <address>{footer.address}</address>
          <div className="social">
            {footer.social.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label}>{socialIcon(s.label)}</a>
            ))}
          </div>
          <div className="policy-links">
            {footer.policyLinks.map((p, i) => (
              <span key={p.label}>
                <a href={p.href}>{p.label}</a>
                {i < footer.policyLinks.length - 1 && <span className="sep"> | </span>}
              </span>
            ))}
          </div>
        </div>

        <div className="footer-copy">
          <span>{footer.copyright}</span>
          <span>{footer.company}</span>
          <span>{footer.cin}</span>
        </div>
      </footer>
      <style jsx>{`
        a { color: inherit; text-decoration: none; }
        a:hover { text-decoration: underline; }
        ul { list-style: none; margin: 0; padding: 0; }
        .container { box-sizing: border-box; }
        /* ---------- Footer ---------- */
        .footer {
          background: #222120;
          color: #9a9a9a;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          font-size: 0.8125rem;
          font-weight: 300;
          letter-spacing: 0.015em;
        }
        .footer-columns {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 44px 40px;
          max-width: 1320px;
          margin: 0 auto;
          padding: 56px 100px 52px;
        }
        .footer-col h4 {
          margin: 0 0 14px;
          font-size: 1rem;
          font-weight: 400;
          color: #fff;
          line-height: 1.2;
        }
        .footer-col ul li { margin-bottom: 13px; line-height: 1.45; }
        .footer-col a { color: #9a9a9a; }
        .footer-col a:hover { color: #fff; text-decoration: none; }

        .footer-bottom {
          display: grid;
          grid-template-columns: 200px minmax(0, 1fr) 200px minmax(0, 1.5fr);
          gap: 28px 40px;
          align-items: center;
          max-width: 1320px;
          margin: 0 auto;
          padding: 36px 60px;
          border-top: 1px solid #3a3a3a;
        }
        .footer-logo { display: flex; align-items: center; }
        .footer-logo img { display: block; height: 44px; width: auto; }
        .footer-logo .logo-mark { background: #e30613; }
        .footer-logo .logo-text strong { font-size: 0.875rem; color: #fff; font-weight: 600; }
        .footer-bottom address {
          font-style: normal;
          font-size: 0.8125rem;
          line-height: 1.7;
          text-align: justify;
          letter-spacing: 0.03em;
          color: #9a9a9a;
        }
        .social {
          display: flex;
          align-items: center;
          gap: 22px;
        }
        .social a {
          display: inline-flex;
          line-height: 0;
          opacity: 0.95;
        }
        .social a:hover { opacity: 0.6; text-decoration: none; }
        .policy-links {
          font-size: 0.875rem;
          line-height: 1.7;
          letter-spacing: 0.02em;
          color: #9a9a9a;
          text-align: left;
        }
        .policy-links a { color: #9a9a9a; }
        .policy-links a:hover { color: #fff; text-decoration: none; }
        .sep { color: #666; }

        .footer-copy {
          background: #0e0e0e;
          color: #aaa;
          font-size: 0.75rem;
          display: flex;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 8px 24px;
          padding: 22px 100px;
        }

        @media (max-width: 1000px) {
          .footer-columns { grid-template-columns: repeat(2, 1fr); padding: 40px 28px; }
          .footer-bottom { grid-template-columns: 1fr; padding: 28px; }
          .footer-bottom address { text-align: left; }
          .social { justify-self: start; }
          .footer-copy { padding: 18px 28px; }
        }
        @media (max-width: 560px) {
          .footer-columns { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}
