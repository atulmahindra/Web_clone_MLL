"use client";

import { useEffect, useId, useRef, useState } from "react";

function isExternal(href = "") {
  return /^https?:\/\//i.test(href);
}

function linkProps(href) {
  return isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

function Chevron({ dir }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d={dir < 0 ? "M7.5 2 3.5 6l4 4" : "M4.5 2l4 4-4 4"} fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export default function StoriesSection({ block }) {
  const { background, panelImage, panelImageAlt, panelLabel, panelHref, tabs = [] } = block;
  const hasTabs = tabs.length > 1;
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [indicator, setIndicator] = useState(null);
  const trackRefs = useRef([]);
  const tabRefs = useRef([]);
  const tablistRef = useRef(null);
  const uid = useId();

  function updateEdges() {
    const el = trackRefs.current[active];
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }

  // Arrow states follow the visible tab's track.
  useEffect(() => {
    const el = trackRefs.current[active];
    if (!el) return;
    updateEdges();
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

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

  function scrollByCard(dir) {
    const el = trackRefs.current[active];
    if (!el) return;
    const card = el.querySelector(".story");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * ((card?.offsetWidth || el.clientWidth) + gap), behavior: reduce ? "auto" : "smooth" });
  }

  function onTabKey(e, i) {
    const n = tabs.length;
    const next = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : null;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section
      className="stories"
      aria-label={panelImageAlt || "Stories"}
      style={background ? { backgroundImage: `url("${background}")` } : undefined}
    >
      <a className="panel" href={panelHref || "#"} {...linkProps(panelHref)}>
        {panelImage ? <img src={panelImage} alt={panelImageAlt || ""} loading="lazy" /> : <span className="panel-fill" />}
        <span className="bar">{panelLabel || "View All"}</span>
      </a>

      <div className="main">
        {hasTabs && (
          <div className={`tabs${indicator ? " has-indicator" : ""}`} role="tablist" aria-label="Story type" ref={tablistRef}>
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

        <div className="arrows">
          <button type="button" className="arrow" aria-label="Previous stories" disabled={edges.start} onClick={() => scrollByCard(-1)}>
            <Chevron dir={-1} />
          </button>
          <button type="button" className="arrow" aria-label="Next stories" disabled={edges.end} onClick={() => scrollByCard(1)}>
            <Chevron dir={1} />
          </button>
        </div>

        {/* All tabs share one grid cell, so the section keeps the height of the tallest tab
            and the left photo doesn't resize (zoom) when switching tabs. */}
        <div className="panels">
          {tabs.map((t, ti) => {
            const isActive = ti === active;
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
                <div
                  className="track"
                  ref={(el) => {
                    trackRefs.current[ti] = el;
                  }}
                  onScroll={() => {
                    if (isActive) updateEdges();
                  }}
                >
                  {(t.items || []).map((it, i) => (
                    <article key={i} className="story" style={{ "--delay": `${Math.min(i, 4) * 80}ms` }}>
                      {it.image ? <img src={it.image} alt="" loading="lazy" /> : <span className="img-fill" />}
                      <p className="story-title">{it.title}</p>
                      {it.name ? <p className="story-name">{it.name}</p> : null}
                      {it.role ? <p className="story-role">{it.role}</p> : null}
                      {it.href ? (
                        <a className="story-link" href={it.href} aria-label={`Read more: ${it.name || it.title}`} {...linkProps(it.href)}>
                          Read More
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .stories {
          display: grid;
          grid-template-columns: 26.4% minmax(0, 1fr);
          background-color: #f3f3f3;
          background-position: center;
          background-repeat: no-repeat;
          background-size: cover;
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-stretch: semi-expanded;
        }

        .panel {
          display: flex;
          flex-direction: column;
          color: #fff;
          text-decoration: none;
        }
        .panel img,
        .panel-fill {
          display: block;
          /* natural height sets the section height; grows (cropping) if the cards column is taller */
          flex: 1 0 auto;
          width: 100%;
          object-fit: cover;
          object-position: top;
          background: #222;
        }
        .bar {
          padding: 0.7rem 1rem;
          font-size: 0.9375rem;
          text-align: center;
          background: #d7262e;
          transition: background 0.2s ease;
        }
        .panel:hover .bar {
          background: #b81e25;
          text-decoration: underline;
        }

        .main {
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 3.25rem 0 3rem 2rem;
        }

        .tabs {
          position: relative;
          display: flex;
          margin-right: 1.5rem;
          border-bottom: 1px solid #c8c8c8;
        }
        .tab {
          margin-bottom: -1px;
          padding: 0.9rem 1.25rem;
          font: inherit;
          font-size: 0.9375rem;
          color: #231f20;
          background: none;
          border: 0;
          border-bottom: 2px solid transparent;
          cursor: pointer;
          transition: color 0.3s ease;
        }
        .tab:hover {
          color: #d7262e;
        }
        .tab.is-active {
          color: #d7262e;
          border-bottom-color: #d7262e;
        }
        /* once measured, the sliding indicator replaces the per-tab underline */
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
        .tab:focus-visible,
        .arrow:focus-visible {
          outline: 2px solid #d7262e;
          outline-offset: 2px;
        }

        .arrows {
          display: flex;
          justify-content: flex-end;
          gap: 0.6rem;
          margin: 2rem 0.75rem 1.25rem 0;
        }
        .arrow {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          padding: 0;
          color: #231f20;
          background: transparent;
          border: 1px solid #231f20;
          border-radius: 50%;
          cursor: pointer;
          transition: color 0.2s ease, border-color 0.2s ease, opacity 0.2s ease;
        }
        .arrow:hover:not(:disabled) {
          color: #d7262e;
          border-color: #d7262e;
        }
        .arrow:disabled {
          opacity: 0.3;
          cursor: default;
        }

        .panels {
          display: grid;
          min-width: 0;
        }
        .tabpanel {
          grid-area: 1 / 1;
          min-width: 0;
          visibility: hidden;
          /* stay visible briefly so outgoing cards can fade */
          transition: visibility 0s linear 0.2s;
        }
        .tabpanel.is-active {
          visibility: visible;
          transition: none;
        }

        .track {
          display: flex;
          gap: 2rem;
          padding: 0 0.75rem 0.25rem 0;
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scrollbar-width: none;
        }
        .track::-webkit-scrollbar {
          display: none;
        }
        .story {
          flex: 0 0 calc((100% - 4rem) / 3);
          scroll-snap-align: start;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .tabpanel.is-active .story {
          opacity: 1;
          transform: none;
          transition: opacity 0.45s ease var(--delay), transform 0.45s ease var(--delay);
        }
        .story img,
        .img-fill {
          display: block;
          width: 100%;
          aspect-ratio: 465 / 320;
          object-fit: cover;
          object-position: center top;
          background: #ddd;
        }
        .story-title {
          margin: 0.9rem 0 0;
          font-size: 0.875rem;
          line-height: 1.4;
          color: #444;
          text-align: justify;
        }
        .story-name {
          margin: 0.5rem 0 0;
          font-size: 0.875rem;
          font-weight: 600;
          color: #231f20;
        }
        .story-role {
          margin: 0.1rem 0 0;
          font-size: 0.75rem;
          color: #777;
        }
        .story-link {
          display: inline-block;
          margin-top: 0.35rem;
          font-size: 0.875rem;
          color: #d7262e;
          text-decoration: none;
        }
        .story-link:hover {
          text-decoration: underline;
        }

        @media (max-width: 1100px) {
          .story {
            flex-basis: calc((100% - 2rem) / 2);
          }
        }
        @media (max-width: 800px) {
          .stories {
            grid-template-columns: 1fr;
          }
          .panel img,
          .panel-fill {
            flex: none;
            height: 340px;
          }
          .main {
            padding: 1.5rem 0 2.5rem 1.25rem;
          }
          .tabs {
            margin-right: 1.25rem;
          }
          .story {
            flex-basis: 80%;
          }
          .story-title {
            text-align: left;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .indicator,
          .tabpanel,
          .story,
          .tabpanel.is-active .story {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
