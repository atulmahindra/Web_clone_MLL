"use client";

import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import RichText, { linkProps } from "./RichText";

const clean = (p = "") => p.split(/[?#]/)[0].replace(/\/+$/, "") || "/";
const first = (p = "") => clean(p).split("/")[1] || "";

// The file type shown on the icon: PDF, MP3, DOC, XLS, or a play mark for video pages.
function kindOf(href = "") {
  const ext = (/\.([a-z0-9]{2,4})(?:[?#]|$)/i.exec(href.split(/[?#]/)[0]) || [])[1]?.toLowerCase();
  if (ext === "mp3" || ext === "wav" || ext === "m4a") return "MP3";
  if (ext === "doc" || ext === "docx") return "DOC";
  if (ext === "xls" || ext === "xlsx" || ext === "csv") return "XLS";
  if (ext === "pdf") return "PDF";
  if (/youtu\.?be|vimeo\.com/i.test(href)) return "video";
  return ext ? ext.toUpperCase().slice(0, 4) : "PDF";
}

function DocIcon({ href }) {
  const kind = kindOf(href);
  return (
    <svg width="26" height="32" viewBox="0 0 26 32" aria-hidden="true">
      <path d="M1 1h16l8 8v22H1z" fill="#fff" stroke="#c7c7c7" />
      <path d="M17 1v8h8" fill="none" stroke="#c7c7c7" />
      {kind === "video" ? (
        <>
          <circle cx="11" cy="20" r="6.5" fill="#e8002f" />
          <path d="M9 16.8v6.4l5.2-3.2z" fill="#fff" />
        </>
      ) : (
        <>
          <rect x="0" y="17" width="20" height="9" rx="1" fill="#e8002f" />
          <text x="10" y="24" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">
            {kind}
          </text>
        </>
      )}
    </svg>
  );
}

// Investor & media document pages, as on live: a strip of sections on top, the section's pages on
// the left, and on the right a heading, a year filter and the documents (title, date, link).
export default function DocLibrary({ block }) {
  const { sections = [], menu = [], heading, groups = [], text, emptyText } = block;
  const path = clean(usePathname() || "");
  const uid = useId();
  const [year, setYear] = useState(0);
  const group = groups[Math.min(year, Math.max(0, groups.length - 1))] || { items: [] };
  const items = group.items || [];
  const showYears = groups.length > 1 || Boolean(groups[0]?.label);

  return (
    <section className="doclib">
      <div className="blk-wrap">
        {sections.length ? (
          <nav className="sections" aria-label="Investor sections">
            <ul>
              {sections.map((s, i) => {
                const on = s.href && first(s.href) === first(path);
                return (
                  <li key={i}>
                    <a href={s.href || "#"} className={on ? "on" : undefined} aria-current={on ? "page" : undefined} {...linkProps(s.href)}>
                      {s.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        <div className={`layout ${menu.length ? "has-menu" : ""}`}>
          {menu.length ? (
            <aside className="menu">
              <ul>
                {menu.map((m, i) => {
                  const on = m.href && clean(m.href) === path;
                  return (
                    <li key={i}>
                      <a href={m.href || "#"} className={on ? "on" : undefined} aria-current={on ? "page" : undefined} {...linkProps(m.href)}>
                        {m.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </aside>
          ) : null}

          <div className="main">
            {heading || showYears ? (
              <div className="top">
                {heading ? <h2>{heading}</h2> : <span />}
                {showYears ? (
                  <label className="year" htmlFor={`${uid}-year`}>
                    <span>Year:</span>
                    <select id={`${uid}-year`} value={year} onChange={(e) => setYear(Number(e.target.value))}>
                      {groups.map((g, i) => (
                        <option key={i} value={i}>
                          {g.label || `List ${i + 1}`}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : null}
              </div>
            ) : null}

            {items.length ? (
              <ul className="list">
                {items.map((d, i) => (
                  <li key={i}>
                    {d.href ? (
                      <a className="icon" href={d.href} {...linkProps(d.href)} tabIndex={-1} aria-hidden="true">
                        <DocIcon href={d.href} />
                      </a>
                    ) : (
                      <span className="icon">
                        <DocIcon href={d.href} />
                      </span>
                    )}
                    <div className="info">
                      {d.href ? (
                        <a className="title" href={d.href} {...linkProps(d.href)}>
                          {d.title}
                        </a>
                      ) : (
                        <span className="title">{d.title}</span>
                      )}
                      {d.date ? <span className="date">Published on: {d.date}</span> : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : groups.length ? (
              <p className="empty">{emptyText || "No documents for this year."}</p>
            ) : null}

            {text ? (
              <div className="text">
                <RichText text={text} />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <style jsx>{`
        .doclib {
          padding: 1.25rem 0 3rem;
        }
        .sections ul {
          display: flex;
          flex-wrap: wrap;
          gap: 0.625rem;
          margin: 0 0 2.5rem;
          padding: 0;
          list-style: none;
        }
        .sections a {
          display: block;
          padding: 0.75rem 1.25rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.3;
          color: #202020;
          background: #f4f4f4;
          border: 1px solid #e2e2e2;
          text-decoration: none;
          transition: background-color 0.2s, color 0.2s;
        }
        .sections a:hover,
        .sections a.on {
          color: #fff;
          background: #e8002f;
          border-color: #e8002f;
          text-decoration: none;
        }
        .layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 2rem;
        }
        .layout.has-menu {
          grid-template-columns: 17.5rem minmax(0, 1fr);
        }
        .menu ul {
          margin: 0;
          padding: 0;
          list-style: none;
          border-top: 1px solid #e2e2e2;
        }
        .menu a {
          display: block;
          padding: 0.875rem 1rem 0.875rem 1.125rem;
          font-size: 0.875rem;
          line-height: 1.4;
          color: #464646;
          border-bottom: 1px solid #e2e2e2;
          border-left: 3px solid transparent;
          text-decoration: none;
          transition: color 0.2s, border-color 0.2s;
        }
        .menu a:hover {
          color: #e8002f;
          text-decoration: none;
        }
        .menu a.on {
          color: #e8002f;
          font-weight: 600;
          border-left-color: #e8002f;
          background: #fafafa;
        }
        .top {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid #e2e2e2;
        }
        .top h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
          line-height: 1.3;
          color: #202020;
        }
        .year {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #464646;
        }
        .year select {
          min-width: 10rem;
          padding: 0.5rem 0.75rem;
          font: inherit;
          color: #202020;
          background: #fff;
          border: 1px solid #c7c7c7;
          border-radius: 4px;
        }
        .list {
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .list li {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 0;
          border-bottom: 1px solid #ececec;
        }
        .icon {
          flex-shrink: 0;
          line-height: 0;
        }
        .info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          min-width: 0;
        }
        .title {
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.5;
          color: #202020;
          overflow-wrap: anywhere;
        }
        a.title:hover {
          color: #e8002f;
          text-decoration: none;
        }
        .date {
          font-size: 0.75rem;
          color: #7a7979;
        }
        .empty {
          margin: 1.5rem 0 0;
          font-size: 0.875rem;
          color: #7a7979;
        }
        .text {
          margin-top: 1.5rem;
          font-size: 0.8125rem;
          line-height: 1.6;
          color: #464646;
        }
        @media (max-width: 900px) {
          .layout.has-menu {
            grid-template-columns: minmax(0, 1fr);
          }
        }
        @media (max-width: 560px) {
          .sections a {
            padding: 0.625rem 0.875rem;
            font-size: 0.8125rem;
          }
          .top h2 {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </section>
  );
}
