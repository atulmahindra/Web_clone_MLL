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
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: true });
  const trackRef = useRef(null);
  const uid = useId();
  const items = tabs[active]?.items || [];

  function updateEdges() {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 2,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
  }

  // Back to the first card on tab change; keep arrow states right on resize.
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    updateEdges();
    const ro = new ResizeObserver(updateEdges);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  function scrollByCard(dir) {
    const el = trackRef.current;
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
    document.getElementById(`${uid}-tab-${next}`)?.focus();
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
        {tabs.length > 1 && (
          <div className="tabs" role="tablist" aria-label="Story type">
            {tabs.map((t, i) => (
              <button
                key={i}
                id={`${uid}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${uid}-panel`}
                tabIndex={i === active ? 0 : -1}
                className={`tab${i === active ? " is-active" : ""}`}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
              >
                {t.label}
              </button>
            ))}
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

        <div
          id={`${uid}-panel`}
          role={tabs.length > 1 ? "tabpanel" : undefined}
          aria-labelledby={tabs.length > 1 ? `${uid}-tab-${active}` : undefined}
          className="track"
          ref={trackRef}
          onScroll={updateEdges}
        >
          {items.map((it, i) => (
            <article key={`${active}-${i}`} className="story">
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
          font-size: 1rem;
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
          display: flex;
          margin-right: 1.5rem;
          border-bottom: 1px solid #c8c8c8;
        }
        .tab {
          margin-bottom: -1px;
          padding: 1rem 1.25rem;
          font: inherit;
          font-size: 1rem;
          color: #231f20;
          background: none;
          border: 0;
          border-bottom: 2px solid transparent;
          cursor: pointer;
        }
        .tab:hover {
          color: #d7262e;
        }
        .tab.is-active {
          color: #d7262e;
          border-bottom-color: #d7262e;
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
          margin: 1rem 0 0;
          font-size: 0.9375rem;
          line-height: 1.45;
          color: #444;
          text-align: justify;
        }
        .story-name {
          margin: 0.6rem 0 0;
          font-size: 0.9375rem;
          font-weight: 600;
          color: #231f20;
        }
        .story-role {
          margin: 0.1rem 0 0;
          font-size: 0.8125rem;
          color: #777;
        }
        .story-link {
          display: inline-block;
          margin-top: 0.35rem;
          font-size: 0.9375rem;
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
      `}</style>
    </section>
  );
}
