"use client";

import { Fragment, useId, useState } from "react";

// Small white carets for the phone list: right when shut, up when open (as on live).
const CARET_RIGHT = (
  <svg viewBox="0 0 192 512" aria-hidden="true">
    <path fill="currentColor" d="M0 128v256l160-128z" />
  </svg>
);
const CARET_UP = (
  <svg viewBox="0 0 320 512" aria-hidden="true">
    <path fill="currentColor" d="M16 352h288L160 192z" />
  </svg>
);

// White 25px brand icons, as on live (X, Facebook, LinkedIn, Instagram).
const SOCIAL = {
  X: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3l7.3-8.4L2 2h6.5l4.4 5.8L18.9 2z" />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="currentColor" />
      <path fill="#231f20" d="M13.5 24v-9.2h3.1l.5-3.6h-3.6V8.9c0-1 .3-1.7 1.8-1.7h1.9V4c-.3 0-1.5-.1-2.8-.1-2.8 0-4.6 1.7-4.6 4.7v2.6H6.7v3.6h3.1V24z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="2.5" fill="currentColor" />
      <rect x="4.2" y="9" width="3.3" height="10.8" fill="#231f20" />
      <circle cx="5.85" cy="5.6" r="1.95" fill="#231f20" />
      <path fill="#231f20" d="M10.1 9h3.2v1.5c.5-.9 1.6-1.8 3.3-1.8 3.4 0 4 2.2 4 5.1v6H17.3v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.4h-3.4z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="18.2" cy="5.8" r="1.4" fill="currentColor" />
    </svg>
  ),
};

// Links to other sites (the live site, social networks, PDFs) open in a new tab.
function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

// Measured on mahindralogistics.com: two rows of four link columns in a 1200px row; a ruled row with
// logo | address | social icons | policy links; a black copyright bar in three cells.
// At 1200px and below the columns go two by two; on phones they become a tap-to-open list.
export default function SiteFooter({ footer }) {
  const policy = footer.policyLinks || [];
  const breakAfter = Number(footer.policyBreakAfter) || 0;
  const iconFor = (label = "") => SOCIAL[Object.keys(SOCIAL).find((k) => k.toLowerCase() === label.trim().toLowerCase())] || label;
  const uid = useId();
  const [open, setOpen] = useState(() => new Set());
  const toggle = (i) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <>
      <footer className="footer">
        {/* phones only: each column's links open under its title */}
        <div className="acc">
          {footer.columns.map((col, ci) => {
            const isOpen = open.has(ci);
            const panelId = `${uid}-panel-${ci}`;
            return (
              <div key={ci} className={isOpen ? "acc-item open" : "acc-item"}>
                <h4 className="acc-h">
                  <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(ci)}>
                    <span className="caret">{isOpen ? CARET_UP : CARET_RIGHT}</span>
                    {col.title}
                  </button>
                </h4>
                <div id={panelId} className="acc-panel">
                  <div className="acc-clip">
                    <ul className="acc-body">
                      {col.links.map((l, i) => (
                        <li key={i}>
                          <a href={l.href || "#"} {...linkProps(l.href)}>{l.label}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="cols">
          {footer.columns.map((col, ci) => (
            <div key={ci} className="col">
              <h4>{col.title}</h4>
              <ul>
                {col.links.map((l, i) => (
                  <li key={i}>
                    <a href={l.href || "#"} {...linkProps(l.href)}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bottom">
          <div className="bottom-inner">
            <div className="cell brand">
              <a href="/" className="logo" aria-label="Home">
                <img src={footer.logo} alt="" width="150" height="59" />
              </a>
            </div>
            <div className="cell addr">
              <address>{footer.address}</address>
            </div>
            <div className="cell social">
              {footer.social.map((s, i) => (
                <a key={i} href={s.href || "#"} aria-label={s.label} {...linkProps(s.href)}>
                  {iconFor(s.label)}
                </a>
              ))}
            </div>
            <div className="cell policy">
              <p>
                {policy.map((p, i) => (
                  <Fragment key={i}>
                    <a href={p.href || "#"} {...linkProps(p.href)}>{p.label}</a>
                    {i < policy.length - 1 ? " | " : null}
                    {breakAfter && i + 1 === breakAfter && i < policy.length - 1 ? <br /> : null}
                  </Fragment>
                ))}
              </p>
            </div>
          </div>
        </div>

        <div className="copy">
          <div className="copy-inner">
            <span>{footer.copyright}</span>
            <span>{footer.company}</span>
            <span>{footer.cin}</span>
          </div>
        </div>
      </footer>
      <style jsx>{`
        .footer {
          background: #231f20;
          color: #8c8c8c;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
          font-size: 0.8125rem;
          line-height: 1.5;
        }
        a {
          color: inherit;
          text-decoration: none;
        }
        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        /* Link columns: 14px white headings, 13px grey links 6px apart, 20px between the rows. */
        .cols {
          box-sizing: border-box;
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          row-gap: 1.25rem;
          max-width: 75rem;
          margin: 0 auto;
          padding: 1.875rem 0 0.625rem;
        }
        .col {
          min-width: 0;
          padding: 0 0.9375rem;
        }
        .col h4 {
          margin: 0 0 0.3125rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #fff;
        }
        .col li {
          margin-bottom: 0.375rem;
        }
        /* live sets these in Georama at normal width, narrower than the rest of the site */
        .col a {
          display: block;
          font-family: "Georama Text", "Georama", Arial, Helvetica, sans-serif;
          font-stretch: normal;
          color: #8c8c8c;
          transition: color 0.3s;
        }
        .col a:hover {
          color: #fff;
        }

        /* logo 13% | address 26% | social 19% | policy links 42% */
        .bottom {
          border-top: 1px solid #4a4a4a;
        }
        .bottom-inner {
          box-sizing: border-box;
          display: flex;
          flex-wrap: wrap;
          align-items: flex-start;
          max-width: 75rem;
          margin: 0 auto;
          padding: 1.25rem 0;
        }
        .cell {
          box-sizing: border-box;
          min-width: 0;
          padding: 0 0.9375rem;
        }
        .brand {
          width: 13%;
        }
        .addr {
          width: 26%;
        }
        .social {
          width: 19%;
        }
        .policy {
          width: 42%;
        }
        /* 150px wide, but never wider than its cell (126px in the desktop row, as on live) */
        .logo {
          display: block;
          max-width: 9.375rem;
          line-height: 0;
        }
        .logo img {
          display: block;
          width: 100%;
          height: auto;
        }
        address {
          font-style: normal;
          text-align: justify;
        }
        /* live's icons sit 3px above the row's centre (their inline line box) */
        .social {
          display: flex;
          align-self: center;
          justify-content: center;
          gap: 0.625rem;
          padding-bottom: 0.375rem;
        }
        .social a {
          display: block;
          width: 1.5625rem;
          height: 1.5625rem;
          color: #fff;
          transition: transform 0.3s;
        }
        .social a:hover {
          transform: translateY(-5px);
        }
        .social :global(svg) {
          display: block;
          width: 100%;
          height: 100%;
        }
        .policy {
          align-self: center;
        }
        .policy p {
          margin: 0;
          text-align: justify;
        }
        .policy a {
          transition: color 0.3s;
        }
        .policy a:hover {
          font-weight: 700;
        }

        .copy {
          color: #fff;
          background: #0a0a0a;
        }
        .copy-inner {
          box-sizing: border-box;
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          max-width: 75rem;
          margin: 0 auto;
          padding: 0.625rem 0;
        }
        /* live starts all three at the left of their cell, justified when they wrap */
        .copy-inner span {
          padding: 0 0.9375rem;
          text-align: justify;
        }

        /* Phone list (hidden above 767px) */
        .acc {
          display: none;
          padding: 0.625rem 0.9375rem;
        }
        .acc-h {
          margin: 0;
        }
        .acc-h button {
          display: flex;
          align-items: center;
          width: 100%;
          padding: 0.75rem;
          border: 0;
          background: none;
          color: #fff;
          font-family: inherit;
          font-stretch: inherit;
          font-size: 0.8125rem;
          font-weight: 700;
          line-height: 1;
          text-align: left;
          cursor: pointer;
        }
        .caret {
          display: flex;
          align-items: center;
          flex: none;
          width: 0.8125rem;
          height: 0.8125rem;
        }
        .caret :global(svg) {
          display: block;
          height: 100%;
          width: auto;
        }
        /* opens and closes with a slide, like live's toggle */
        .acc-panel {
          display: grid;
          grid-template-rows: 0fr;
          visibility: hidden;
          transition: grid-template-rows 0.4s ease, visibility 0s linear 0.4s;
        }
        .open .acc-panel {
          grid-template-rows: 1fr;
          visibility: visible;
          transition: grid-template-rows 0.4s ease, visibility 0s;
        }
        .acc-clip {
          min-height: 0;
          overflow: hidden;
        }
        .acc-body {
          padding: 0.75rem 0.625rem;
          border-bottom: 1px solid #d5d8dc;
        }
        .acc-body a {
          display: block;
          margin-bottom: 0.375rem;
          padding: 0.3125rem 0;
          font-family: "Georama Text", "Georama", Arial, Helvetica, sans-serif;
          font-stretch: normal;
          color: #8c8c8c;
          transition: color 0.3s;
        }
        .acc-body a:hover {
          color: #fff;
        }

        a:focus-visible,
        .acc-h button:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        /* 1200px and below (as live): link columns two by two in a 980px row;
           the ruled row splits into logo 35% | address 65%, then icons 30% | policy links 70% */
        @media (max-width: 1200px) {
          .cols {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            max-width: 61.25rem;
          }
          .bottom-inner {
            max-width: 61.25rem;
            padding: 0.625rem 0 1.25rem;
          }
          .cell {
            padding-top: 0.625rem;
          }
          .brand {
            width: 35%;
          }
          .addr {
            width: 65%;
          }
          .social {
            width: 30%;
          }
          .policy {
            width: 70%;
          }
          .copy-inner {
            max-width: 61.25rem;
          }
        }
        /* 991px and below the row narrows to 738px, as on live */
        @media (max-width: 991px) {
          .cols,
          .bottom-inner,
          .copy-inner {
            max-width: 46.125rem;
          }
        }
        /* Phones: the tap-to-open list replaces the columns; everything else stacks */
        @media (max-width: 767px) {
          .cols {
            display: none;
          }
          .acc {
            display: block;
          }
          .bottom-inner {
            display: block;
            max-width: none;
            padding: 1.25rem 0 0.625rem;
          }
          .cell,
          .brand,
          .addr,
          .social,
          .policy {
            width: auto;
            padding: 0 0.9375rem;
          }
          .addr {
            margin-top: 1.875rem;
          }
          .social {
            margin-top: 2.1875rem;
            padding-bottom: 0;
          }
          .policy {
            margin-top: 2.5rem;
          }
          .copy-inner {
            display: block;
            max-width: none;
          }
          .copy-inner span {
            display: block;
            padding: 0.625rem 0.9375rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .social a,
          .acc-panel,
          .open .acc-panel {
            transition: none;
          }
          .social a:hover {
            transform: none;
          }
        }
      `}</style>
    </>
  );
}
