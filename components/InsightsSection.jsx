"use client";

import { useEffect, useId, useRef, useState } from "react";

function linkProps(href = "") {
  return /^https?:\/\//i.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

// Scrollable list with an always-visible custom scrollbar (grey rounded track,
// red rounded thumb). The browser's own scrollbar is hidden because macOS hides
// it until scrolling and Chrome ignores ::-webkit-scrollbar styling in some setups.
function ScrollList({ children }) {
  const listRef = useRef(null);
  const trackRef = useRef(null);
  const drag = useRef(null);
  const [thumb, setThumb] = useState({ size: 1, offset: 0, scrollable: false });

  function update() {
    const el = listRef.current;
    if (!el) return;
    const range = el.scrollHeight - el.clientHeight;
    if (range <= 1) {
      setThumb({ size: 1, offset: 0, scrollable: false });
      return;
    }
    const size = Math.max(el.clientHeight / el.scrollHeight, 0.1);
    setThumb({ size, offset: (el.scrollTop / range) * (1 - size), scrollable: true });
  }

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    document.fonts?.ready.then(update);
    return () => ro.disconnect();
  }, []);

  function onThumbDown(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, top: listRef.current.scrollTop };
  }
  function onThumbMove(e) {
    if (!drag.current) return;
    const el = listRef.current;
    const track = trackRef.current.clientHeight;
    const ratio = (el.scrollHeight - el.clientHeight) / (track * (1 - thumb.size));
    el.scrollTop = drag.current.top + (e.clientY - drag.current.y) * ratio;
  }
  function onThumbUp() {
    drag.current = null;
  }
  // Clicking the track pages up or down towards the click.
  function onTrackDown(e) {
    const el = listRef.current;
    const rect = trackRef.current.getBoundingClientRect();
    const clickAt = (e.clientY - rect.top) / rect.height;
    const dir = clickAt < thumb.offset ? -1 : 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ top: dir * el.clientHeight * 0.9, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="scroll-wrap">
      <div className="scroll-list" ref={listRef} onScroll={update}>
        <ul>{children}</ul>
      </div>
      {thumb.scrollable && (
        <div className="scrollbar" aria-hidden="true" onPointerDown={onTrackDown}>
          <div className="track" ref={trackRef}>
            <div
              className="thumb"
              style={{ top: `${thumb.offset * 100}%`, height: `${thumb.size * 100}%` }}
              onPointerDown={onThumbDown}
              onPointerMove={onThumbMove}
              onPointerUp={onThumbUp}
              onPointerCancel={onThumbUp}
            />
          </div>
        </div>
      )}

      <style jsx>{`
        .scroll-wrap {
          position: relative;
          height: 22.5rem;
          margin-right: 0.375rem;
        }
        .scroll-list {
          box-sizing: border-box;
          height: 100%;
          padding: 0 1.5625rem 0 0.9375rem;
          overflow-y: auto;
          scrollbar-width: none;
        }
        .scroll-list::-webkit-scrollbar {
          display: none;
        }
        ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }
        /* wide invisible hit area around the thin visible track */
        .scrollbar {
          position: absolute;
          top: 0;
          right: -6px;
          bottom: 0;
          width: 16px;
          display: flex;
          justify-content: center;
          cursor: pointer;
          touch-action: none;
        }
        .track {
          position: relative;
          width: 4px;
          height: 100%;
          background: #c8c8c8;
          border-radius: 4px;
        }
        .thumb {
          position: absolute;
          left: 0;
          right: 0;
          background: #e8002f;
          border-radius: 4px;
          cursor: grab;
        }
        .thumb:active {
          cursor: grabbing;
        }
        @media (max-width: 900px) {
          .scroll-wrap {
            height: 20rem;
            margin-right: 0;
          }
        }
      `}</style>
    </div>
  );
}

// Heading, tabs, and per tab: a large featured item on the left and a
// scrollable list of thumbnail + title items on the right.
export default function InsightsSection({ block }) {
  const { headingAccent, heading, tabs = [] } = block;
  const hasTabs = tabs.length > 1;
  const [active, setActive] = useState(0);
  const [indicator, setIndicator] = useState(null);
  const tabRefs = useRef([]);
  const tablistRef = useRef(null);
  const uid = useId();

  // Sliding underline under the selected tab.
  useEffect(() => {
    const list = tablistRef.current;
    if (!list) return;
    const measure = () => {
      const tab = tabRefs.current[active];
      if (tab) setIndicator({ left: tab.offsetLeft, width: tab.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [active]);

  function onTabKey(e, i) {
    const n = tabs.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="insights" aria-label={[headingAccent, heading].filter(Boolean).join(" ") || "Insights"}>
      <div className="inner">
        {(headingAccent || heading) && (
          <h2 className="insights-heading">
            {headingAccent ? <span className="accent">{headingAccent}</span> : null}
            {headingAccent && heading ? " " : null}
            {heading}
          </h2>
        )}

        {hasTabs && (
          <div className={`tabs${indicator ? " has-indicator" : ""}`} role="tablist" aria-label="Insight type" ref={tablistRef}>
            {tabs.map((t, i) => (
              <button
                key={i}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`${uid}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${uid}-panel-${i}`}
                tabIndex={i === active ? 0 : -1}
                className={`tab${i === active ? " is-active" : ""}`}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {t.label}
              </button>
            ))}
            <span
              className="indicator"
              aria-hidden="true"
              style={indicator ? { width: indicator.width, transform: `translateX(${indicator.left}px)` } : undefined}
            />
          </div>
        )}

        {/* All tabs share one grid cell, so switching tabs never changes the section height. */}
        <div className="panels">
          {tabs.map((t, ti) => {
            const isActive = ti === active;
            const f = t.featured || {};
            return (
              <div
                key={ti}
                id={`${uid}-panel-${ti}`}
                role={hasTabs ? "tabpanel" : undefined}
                aria-labelledby={hasTabs ? `${uid}-tab-${ti}` : undefined}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`tabpanel${isActive ? " is-active" : ""}`}
              >
                <div className="featured">
                  <a className="featured-link" href={f.href || "#"} {...linkProps(f.href)}>
                    {f.image ? <img src={f.image} alt="" loading="lazy" /> : <span className="img-fill" />}
                    <span className="featured-title">{f.title}</span>
                  </a>
                  {t.moreLabel && t.moreHref ? (
                    <a className="more" href={t.moreHref} {...linkProps(t.moreHref)}>
                      {t.moreLabel}
                    </a>
                  ) : null}
                </div>

                <ScrollList>
                  {(t.items || []).map((it, i) => (
                    <li key={i} className="list-item">
                      {i === 0 ? <span className="divider divider-top" aria-hidden="true" /> : null}
                      <a className="item" href={it.href || "#"} {...linkProps(it.href)}>
                        {it.image ? <img src={it.image} alt="" loading="lazy" /> : <span className="thumb-fill" />}
                        <span className="item-title">{it.title}</span>
                      </a>
                      <span className="divider" aria-hidden="true" />
                    </li>
                  ))}
                </ScrollList>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .insights {
          background: #fff;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
        }
        /* 1200px row with 15px gutters; 41px of white under the closing line */
        .inner {
          box-sizing: border-box;
          max-width: 75rem;
          margin: 0 auto;
          padding: 2.5rem 0.9375rem 2.5625rem;
        }
        .insights-heading {
          margin: 0 0 0.625rem;
          font-size: 1.25rem;
          font-weight: 700;
          line-height: 1.3333;
          text-align: center;
          color: #202020;
        }
        .accent {
          color: #e8002f;
        }

        /* Live: bold 14px titles, a 1px red line under the open tab, a light grey rule. */
        .tabs {
          position: relative;
          display: flex;
          margin: 0 0 0.9375rem 0.625rem;
          border-bottom: 1px solid #ccc;
        }
        .tab {
          padding: 1rem 2.25rem 1rem 0.1875rem;
          font: inherit;
          font-size: 0.875rem;
          font-weight: 700;
          line-height: 1.3125rem;
          text-align: left;
          color: #231f20;
          background: none;
          border: 0;
          border-bottom: 1px solid transparent;
          cursor: pointer;
          transition: color 0.4s ease;
        }
        .tab:not(:last-child) {
          margin-right: 3.125rem;
        }
        .tab:hover,
        .tab.is-active {
          color: #e8002f;
        }
        .tab.is-active {
          border-bottom-color: #e8002f;
        }
        .tabs.has-indicator .tab.is-active {
          border-bottom-color: transparent;
        }
        .indicator {
          position: absolute;
          left: 0;
          bottom: 0;
          width: 0;
          height: 1px;
          background: #e8002f;
          opacity: 0;
          transition: transform 0.4s ease-in-out, width 0.4s ease-in-out;
        }
        .tabs.has-indicator .indicator {
          opacity: 1;
        }
        .tab:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        /* 5px wider than the text column on each side, like the live inner section */
        .panels {
          display: grid;
          margin: 0 -0.3125rem;
        }
        /* closing line 15px under the columns, as wide as the text column */
        .panels::after {
          content: "";
          grid-area: 2 / 1;
          margin: 0.9375rem 0.3125rem 0;
          border-top: 1px solid #b7b7b7;
        }
        .tabpanel {
          grid-area: 1 / 1;
          display: grid;
          grid-template-columns: 58.1356% minmax(0, 1fr);
          align-items: start;
          min-width: 0;
          visibility: hidden;
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0s linear 0.2s;
        }
        .tabpanel.is-active {
          visibility: visible;
          opacity: 1;
          transform: none;
          transition: opacity 0.45s ease 0.05s, transform 0.45s ease 0.05s;
        }

        .featured {
          min-width: 0;
          padding: 0 0.9375rem;
        }
        .featured-link {
          display: block;
          color: #000;
          text-decoration: none;
        }
        .featured img,
        .img-fill {
          display: block;
          width: 100%;
          max-width: 40.625rem;
          margin: 0 auto;
          aspect-ratio: 650 / 321;
          object-fit: cover;
          background: #eee;
        }
        .featured-title {
          display: block;
          margin-top: 0.625rem;
          font-size: 0.75rem;
          font-weight: 800;
          line-height: 1.5;
          transition: color 0.3s;
        }
        .featured-link:hover .featured-title {
          color: #e8002f;
        }
        .more {
          display: inline-block;
          padding: 0.625rem 0;
          font-size: 0.875rem;
          font-weight: 500;
          line-height: 1;
          color: #e8002f;
          text-decoration: none;
          transition: color 0.3s;
        }
        .more:hover {
          color: #c8022a;
        }

        /* Divider line after every item, as on the live site (Elementor divider:
           1px #B7B7B7 line with 15px space above and below). */
        .divider {
          display: block;
          padding: 0.9375rem 0;
        }
        .divider::before {
          content: "";
          display: block;
          border-top: 1px solid #b7b7b7;
        }
        /* the line above the first item only shows on mobile */
        .divider-top {
          display: none;
        }
        .item {
          display: grid;
          grid-template-columns: 6.3125rem minmax(0, 1fr);
          gap: 0.625rem;
          align-items: center;
          color: #000;
          text-decoration: none;
        }
        .item img,
        .thumb-fill {
          display: block;
          width: 100%;
          aspect-ratio: 650 / 321;
          object-fit: cover;
          background: #eee;
        }
        .item-title {
          font-size: 0.75rem;
          font-weight: 800;
          line-height: 1.5;
          text-align: justify;
          transition: color 0.3s;
        }
        .item:hover .item-title {
          color: #e8002f;
        }
        .featured-link:focus-visible,
        .item:focus-visible,
        .more:focus-visible {
          outline: 2px solid #e8002f;
          outline-offset: 2px;
        }

        @media (max-width: 900px) {
          .tabpanel {
            grid-template-columns: 1fr;
            gap: 1.75rem;
          }
        }
        @media (max-width: 767px) {
          .divider-top {
            display: block;
          }
        }
        @media (max-width: 560px) {
          .insights-heading {
            font-size: 1.125rem;
          }
          .tabs {
            margin-left: 0;
          }
          .tab {
            padding-right: 1.25rem;
          }
          .tab:not(:last-child) {
            margin-right: 1rem;
          }
          .item {
            grid-template-columns: 5rem minmax(0, 1fr);
          }
          .item-title {
            text-align: left;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .indicator,
          .tabpanel,
          .tabpanel.is-active {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
