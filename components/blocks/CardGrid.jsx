"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { linkProps } from "./RichText";
import SectionHeading from "./SectionHeading";

// Share links offered by the round share button on each story card (as on live).
const SHARE = [
  ["Facebook", (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}`, "M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z"],
  ["Twitter", (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}`, "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z"],
  ["LinkedIn", (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, "M5 3.5a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4zM3.1 9.5H7V21H3.1V9.5zm6.3 0h3.7v1.6h.1c.5-1 1.8-2 3.7-2 3.9 0 4.6 2.6 4.6 5.9V21h-3.9v-5.4c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9V21H9.4V9.5z"],
  ["E-mail", (u, t) => `mailto:?subject=${t}&body=${u}`, "M3 5h18v14H3V5zm2 2v.4l7 5 7-5V7H5zm14 2.8-7 5-7-5V17h14V9.8z"],
  ["Whatsapp", (u) => `https://wa.me/?text=${u}`, "M12 2.5a9.4 9.4 0 0 0-8.1 14.2L2.6 21.5l4.9-1.3A9.4 9.4 0 1 0 12 2.5zm0 17.1c-1.4 0-2.8-.4-4-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A7.7 7.7 0 1 1 12 19.6zm4.3-5.8c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.3 6.3 0 0 1-3.1-2.7c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.3-.2z"],
];

function SharePop({ url, title, open, onToggle, id }) {
  // Card links are usually local ("/blogs/…"): share the full address, worked out in the browser.
  const [full, setFull] = useState(url);
  useEffect(() => {
    try {
      setFull(new URL(url, window.location.href).href);
    } catch {
      setFull(url);
    }
  }, [url]);
  const u = encodeURIComponent(full);
  const t = encodeURIComponent(title || "");
  return (
    <div className={`share ${open ? "open" : ""}`} data-share>
      <div className="share-panel" id={id}>
        <p className="share-title">Share</p>
        <ul>
          {SHARE.map(([name, make, d]) => (
            <li key={name}>
              <a href={make(u, t)} target="_blank" rel="noopener noreferrer" tabIndex={open ? undefined : -1}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={d} />
                </svg>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="share-btn" aria-expanded={open} aria-controls={id} aria-label={open ? "Close share options" : `Share ${title || "this story"}`} onClick={onToggle}>
        {open ? (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="x">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 22" aria-hidden="true" className="dots">
            <path d="M13 3L3 11l10 8" />
            <circle cx="13" cy="3" r="3" />
            <circle cx="3" cy="11" r="3" />
            <circle cx="13" cy="19" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}

// A grid of photo cards, in one of two live styles:
//   story cards (default, /stories and /blogs): grey cards, linked title, a share button;
//   "tiles" (/industries): a title and a red "Read More" link, a shadow on hover.
// With tags on the cards it shows a strip of filters ("All", "Customers", …).
// pageSize 0 shows every card (as live); a number shows that many, then "Load more".
export default function CardGrid({ block }) {
  const { accent, heading, items = [], columns = 3, pageSize = 0, linkLabel = "Read More", allLabel = "All", variant } = block;
  const tiles = variant === "tiles";
  const cols = Math.min(4, Math.max(1, Number(columns) || 3));
  const size = Number(pageSize) > 0 ? Number(pageSize) : Infinity;
  const uid = useId();
  const filters = useMemo(() => {
    const seen = [];
    items.forEach((it) => (it.tags || []).forEach((t) => t && !seen.includes(t) && seen.push(t)));
    return seen;
  }, [items]);
  const [filter, setFilter] = useState("");
  const [shown, setShown] = useState(size);
  const [share, setShare] = useState(-1);
  const stripRef = useRef(null);

  const list = filter ? items.filter((it) => (it.tags || []).includes(filter)) : items;
  const visible = list.slice(0, shown);

  function pick(f) {
    setFilter(f);
    setShown(size);
    setShare(-1);
  }
  function scrollStrip(dir) {
    const s = stripRef.current;
    if (s) s.scrollBy({ left: dir * Math.max(200, s.clientWidth * 0.6), behavior: "smooth" });
  }

  // Close an open share menu on Escape or a click elsewhere.
  useEffect(() => {
    if (share < 0) return;
    const onKey = (e) => e.key === "Escape" && setShare(-1);
    const onClick = (e) => !e.target.closest("[data-share]") && setShare(-1);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [share]);

  return (
    <section className={`card-grid ${tiles ? "tiles" : "stories"}`}>
      <div className="blk-wrap">
        {accent || heading ? (
          <div className="head">
            <SectionHeading accent={accent} heading={heading} accentLast={block.accentLast} accentColor={block.accentColor} size={block.size} lined={!!block.lined} />
          </div>
        ) : null}
        {filters.length > 1 ? (
          <div className="strip-wrap">
            <button type="button" className="arrow prev" aria-label="Scroll filters left" onClick={() => scrollStrip(-1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M13.5 8l-4 4 4 4" /></svg>
            </button>
            <div className="strip" ref={stripRef} role="group" aria-label="Filter">
              {["", ...filters].map((f) => (
                <button key={f || "all"} type="button" className={`filter ${filter === f ? "on" : ""}`} aria-pressed={filter === f} onClick={() => pick(f)}>
                  {f || allLabel}
                </button>
              ))}
            </div>
            <button type="button" className="arrow next" aria-label="Scroll filters right" onClick={() => scrollStrip(1)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" /><path d="M10.5 8l4 4-4 4" /></svg>
            </button>
          </div>
        ) : null}
        <ul className="grid" style={{ "--cols": cols }}>
          {visible.map((it, i) => {
            const label = it.linkLabel || linkLabel;
            const canShare = !tiles && /^(https?:\/\/|\/)/i.test(it.href || "");
            return (
              <li key={`${filter}-${i}`} className={`cg-card ${it.subtitle ? "has-sub" : ""}`}>
                {it.image ? (
                  it.href ? (
                    <a className="thumb" href={it.href} {...linkProps(it.href)} tabIndex={-1} aria-hidden="true">
                      <img src={it.image} alt="" loading="lazy" />
                    </a>
                  ) : (
                    <span className="thumb">
                      <img src={it.image} alt="" loading="lazy" />
                    </span>
                  )
                ) : null}
                <div className="cg-body">
                  <div className="cg-text">
                    {it.date ? <p className="date">{it.date}</p> : null}
                    {it.title ? (
                      <h3 className="title">
                        {!tiles && it.href ? (
                          <a href={it.href} {...linkProps(it.href)}>
                            {it.title}
                          </a>
                        ) : (
                          it.title
                        )}
                      </h3>
                    ) : null}
                    {it.subtitle ? <p className="sub">{it.subtitle}</p> : null}
                    {it.text ? <p className="text">{it.text}</p> : null}
                    {tiles && it.href && label ? (
                      <a className="more" href={it.href} {...linkProps(it.href)} aria-label={it.title ? `${label}: ${it.title}` : undefined}>
                        {label}
                      </a>
                    ) : null}
                  </div>
                  {canShare ? (
                    <div className="cg-share">
                      <SharePop url={it.href} title={it.title} id={`${uid}-share-${i}`} open={share === i} onToggle={() => setShare(share === i ? -1 : i)} />
                    </div>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
        {list.length > shown ? (
          <p className="load">
            <button type="button" className="load-btn" onClick={() => setShown((n) => n + size)}>
              Load more ({list.length - shown})
            </button>
          </p>
        ) : null}
      </div>

      <style jsx>{`
        /* Measured on live /stories, /blogs and /industries. */
        .card-grid {
          padding: 3.125rem 0 2.5rem;
        }
        .card-grid.tiles {
          padding-top: 1.25rem;
        }
        .head {
          margin-bottom: 1.25rem;
        }
        /* Filter strip: the same tab strip as "Our Services". */
        .strip-wrap {
          position: relative;
          margin-bottom: 2.1875rem;
          background: #f6f6f6;
          border-bottom: 1px solid #ccc;
        }
        .strip {
          display: flex;
          min-width: 0;
          margin: 0 0 -1px;
          overflow-x: auto;
          scroll-behavior: smooth;
          scrollbar-width: none;
        }
        .strip::-webkit-scrollbar {
          display: none;
        }
        .filter {
          flex: 0 0 auto;
          margin: 0;
          padding: 1rem 2.5rem 1.0625rem;
          border: 0;
          border-bottom: 1px solid transparent;
          background: #f6f6f6;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 700;
          line-height: 1.3125rem;
          color: #231f20;
          white-space: nowrap;
          cursor: pointer;
          transition: all 0.4s;
        }
        .filter:hover,
        .filter.on {
          color: #e8002f;
          border-bottom-color: #e8002f;
        }
        .arrow {
          position: absolute;
          top: 0.625rem;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 2rem;
          height: 2rem;
          padding: 0;
          border: 0;
          background: #f6f6f6;
          cursor: pointer;
        }
        .arrow.prev {
          left: 0;
        }
        .arrow.next {
          right: 0;
        }
        .arrow svg {
          width: 1.375rem;
          height: 1.375rem;
          fill: none;
          stroke: #231f20;
          stroke-width: 1.5;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
          gap: 3.125rem 1.25rem;
          margin: 0;
          padding: 0 0.625rem;
          list-style: none;
        }
        .cg-card {
          display: flex;
          flex-direction: column;
          min-width: 0;
          background: #f8f8f8;
          transition: all 0.3s;
        }
        .cg-card:hover,
        .cg-card:focus-within {
          background: #fff;
          box-shadow: 0 0 17px 0 rgba(0, 0, 0, 0.23);
        }
        .thumb {
          display: block;
          overflow: hidden;
        }
        .thumb img {
          display: block;
          width: 100%;
          height: auto;
          transition: transform 0.2s;
        }
        .cg-card:hover .thumb img {
          transform: scale(1.06);
        }
        .cg-body {
          display: flex;
          flex: 1;
        }
        .cg-text {
          flex: 1;
          min-width: 0;
          padding: 0.3125rem 0.9375rem 1.25rem;
        }
        .cg-share {
          flex: 0 0 4.125rem;
          position: relative;
        }
        .date {
          margin: 0 0 0.25rem;
          font-size: 0.75rem;
          color: #888;
        }
        .title {
          margin: 0;
          font-size: 0.75rem;
          font-weight: 700;
          line-height: 1.4;
          color: #1c1c1c;
          text-align: left;
        }
        .title a {
          color: inherit;
          text-decoration: none;
        }
        .title a:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        /* People cards (name + department) on /stories → Employees. */
        .has-sub .title {
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        .sub {
          margin: 0;
          font-size: 0.6875rem;
          line-height: 1.5;
          color: #464646;
        }
        .text {
          margin: 0.5rem 0 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-align: justify;
        }

        /* Tiles (/industries): wider cards on the full 1200px row, a shadow on hover. */
        .tiles .grid {
          gap: 5.625rem 1.875rem;
          margin: 0 -0.9375rem;
          padding: 0;
        }
        .tiles .cg-card {
          padding-bottom: 1.5625rem;
          border-bottom: 3px solid transparent;
          background: #f7f7f7;
          transition: all 0.4s;
        }
        .tiles .cg-card:hover,
        .tiles .cg-card:focus-within {
          background: #f7f7f7;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.25);
        }
        .tiles .cg-card:hover .thumb img {
          transform: none;
        }
        .tiles .thumb img {
          aspect-ratio: 380 / 262;
          object-fit: cover;
        }
        .tiles .cg-text {
          display: flex;
          flex-direction: column;
          padding: 0.625rem 0.8125rem 0;
        }
        .tiles .title {
          font-size: 0.8125rem;
          font-weight: 400;
          line-height: 1.5;
          color: #464646;
        }
        .more {
          align-self: flex-start;
          margin-top: 0.9375rem;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1.3;
          color: #e8002f;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: none;
        }

        /* Share button and menu. */
        .cg-share :global(.share) {
          position: absolute;
          top: 0;
          left: 0.75rem;
          width: 2.4375rem;
          height: 2.4375rem;
        }
        .cg-share :global(.share-btn) {
          position: relative;
          z-index: 3;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: #f8f8f8;
          cursor: pointer;
        }
        .cg-share :global(.share-btn svg) {
          width: 1.1rem;
          height: 1.1rem;
        }
        .cg-share :global(.share-btn .dots) {
          width: 0.875rem;
          height: 1.25rem;
          fill: #e8002f;
          stroke: #e8002f;
          stroke-width: 1.8;
        }
        .cg-share :global(.share-btn .dots path) {
          fill: none;
        }
        .cg-share :global(.share-btn .x) {
          fill: none;
          stroke: #e8002f;
          stroke-width: 2.6;
        }
        .cg-share :global(.share-btn:focus-visible) {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }
        .cg-share :global(.share-panel) {
          position: absolute;
          right: 0;
          bottom: 0;
          z-index: 2;
          box-sizing: border-box;
          width: 9rem;
          padding: 0.8125rem 0.8125rem 2.75rem;
          border-radius: 4px;
          background: #f8f8f8;
          box-shadow: -5px -4px 13px 2px rgba(0, 0, 0, 0.2);
          opacity: 0;
          visibility: hidden;
          transform: scale(0.3);
          transform-origin: 100% 100%;
          transition: all 0.2s;
        }
        .cg-share :global(.share.open .share-panel) {
          opacity: 1;
          visibility: visible;
          transform: none;
        }
        .cg-share :global(.share-title) {
          margin: 0 0 0.25rem;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
        }
        .cg-share :global(.share-panel ul) {
          margin: 0;
          padding: 0;
          list-style: none;
        }
        .cg-share :global(.share-panel a) {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.3125rem 0;
          font-size: 0.8125rem;
          line-height: 1.5;
          color: #464646;
          text-decoration: none;
          transition: color 0.4s;
        }
        .cg-share :global(.share-panel a:hover) {
          color: #e8002f;
        }
        .cg-share :global(.share-panel svg) {
          flex: 0 0 auto;
          width: 0.8125rem;
          height: 0.8125rem;
          fill: currentColor;
        }

        .load {
          margin: 2rem 0 0;
          text-align: center;
        }
        .load-btn {
          padding: 0.65rem 1.75rem;
          border: 1px solid #e8002f;
          background: #fff;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 600;
          color: #e8002f;
          cursor: pointer;
        }
        .load-btn:hover {
          background: #e8002f;
          color: #fff;
        }
        .filter:focus-visible,
        .arrow:focus-visible,
        .load-btn:focus-visible,
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: -2px;
        }
        /* Live keeps three across down to 768px. */
        @media (max-width: 767px) {
          .grid {
            grid-template-columns: repeat(min(var(--cols), 2), minmax(0, 1fr));
          }
          .tiles .grid {
            margin: 0;
            row-gap: 2rem;
          }
          .filter {
            padding: 0.85rem 1.25rem;
          }
        }
        @media (max-width: 480px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .thumb img,
          .cg-share :global(.share-panel) {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
