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
        }
        .scroll-list {
          height: 100%;
          padding-right: 1.75rem;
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
          background: #d7262e;
          border-radius: 4px;
          cursor: grab;
        }
        .thumb:active {
          cursor: grabbing;
        }
        @media (max-width: 900px) {
          .scroll-wrap {
            height: 20rem;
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
        .inner {
          box-sizing: border-box;
          max-width: 1200px;
          margin: 0 auto;
          padding: 2.5rem 1.25rem 0;
        }
        .insights-heading {
          margin: 0 0 1.5rem;
          font-size: 1.25rem;
          font-weight: 400;
          line-height: 1.2;
          text-align: center;
          color: #231f20;
        }
        .accent {
          color: #d7262e;
        }

        .tabs {
          position: relative;
          display: flex;
          gap: 2rem;
          margin: 0 0 1rem 0.75rem;
          border-bottom: 1px solid #c8c8c8;
        }
        .tab {
          margin-bottom: -1px;
          padding: 0.9rem 1.25rem;
          font: inherit;
          font-size: 0.875rem;
          color: #231f20;
          background: none;
          border: 0;
          border-bottom: 2px solid transparent;
          cursor: pointer;
          transition: color 0.3s ease;
        }
        .tab:hover,
        .tab.is-active {
          color: #d7262e;
        }
        .tab.is-active {
          border-bottom-color: #d7262e;
        }
        .tabs.has-indicator .tab.is-active {
          border-bottom-color: transparent;
        }
        .indicator {
          position: absolute;
          left: 0;
          bottom: -1px;
          width: 0;
          height: 2px;
          background: #d7262e;
          opacity: 0;
          transition: transform 0.35s ease, width 0.35s ease;
        }
        .tabs.has-indicator .indicator {
          opacity: 1;
        }
        .tab:focus-visible {
          outline: 2px solid #d7262e;
          outline-offset: 2px;
        }

        .panels {
          display: grid;
          padding: 0 0 2.5rem 0.75rem;
          border-bottom: 1px solid #c8c8c8;
        }
        .tabpanel {
          grid-area: 1 / 1;
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
          gap: 2rem;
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

        .featured-link {
          display: block;
          color: #231f20;
          text-decoration: none;
        }
        .featured img,
        .img-fill {
          display: block;
          width: 100%;
          aspect-ratio: 650 / 321;
          object-fit: cover;
          background: #eee;
        }
        .featured-title {
          display: block;
          margin-top: 0.9rem;
          font-size: 0.875rem;
          line-height: 1.4;
        }
        .featured-link:hover .featured-title {
          color: #d7262e;
        }
        .more {
          display: inline-block;
          margin-top: 0.5rem;
          font-size: 0.875rem;
          color: #d7262e;
          text-decoration: none;
        }
        .more:hover {
          text-decoration: underline;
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
          grid-template-columns: 6.25rem minmax(0, 1fr);
          gap: 0.75rem;
          align-items: start;
          color: #231f20;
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
          font-size: 0.8125rem;
          line-height: 1.35;
          text-align: justify;
        }
        .item:hover .item-title {
          color: #d7262e;
        }
        .featured-link:focus-visible,
        .item:focus-visible,
        .more:focus-visible {
          outline: 2px solid #d7262e;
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
            gap: 0.5rem;
            margin-left: 0;
          }
          .panels {
            padding-left: 0;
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
