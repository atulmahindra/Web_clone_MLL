// The two vertical tabs fixed to the right edge of every live page ("Track Your Orders", "Book Alyte Now").
// They slide in 1.5s after load, as on the live site.
const DEFAULT_TABS = [
  { label: "Track Your Orders", href: "https://tracking.mahindralogistics.com/", color: "rgba(232, 0, 47, 0.75)" },
  { label: "Book Alyte Now", href: "https://mahindralogistics.com/applink.php", color: "rgb(11, 160, 220)" },
];

export default function SideTabs({ tabs = DEFAULT_TABS }) {
  if (!tabs || !tabs.length) return null;
  return (
    <nav className="side-tabs" aria-label="Quick links">
      <ul>
        {tabs.map((t, i) => (
          <li key={i} style={{ "--tab-bg": t.color || "rgba(232, 0, 47, 0.75)" }}>
            <a href={t.href} target="_blank" rel="noreferrer">
              {t.label}
            </a>
          </li>
        ))}
      </ul>
      <style>{`
        .side-tabs ul {
          position: fixed;
          top: calc(45% - 3.375rem);
          right: 0;
          z-index: 100;
          display: flex;
          flex-direction: column;
          gap: 0.375rem;
          margin: 0;
          padding: 0;
          list-style: none;
          transform: translateX(110%);
          animation: side-tabs-in 1s 1.5s forwards;
        }
        .side-tabs li {
          border-radius: 0.625rem 0 0 0.625rem;
          background: var(--tab-bg);
          transition: width 0.5s, background-color 0.1s;
        }
        .side-tabs a {
          display: block;
          padding: 0.9375rem 0.625rem;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: "Georama", Arial, Helvetica, sans-serif;
          font-size: 0.8125rem;
          line-height: 1.25rem;
          color: #ebebeb;
          text-decoration: none;
          white-space: nowrap;
          transition: all 0.4s;
        }
        .side-tabs li:hover {
          background: #e8002f;
        }
        .side-tabs li:hover a {
          color: #fff;
        }
        .side-tabs a:focus-visible {
          outline: 2px solid #fff;
          outline-offset: -4px;
        }
        @keyframes side-tabs-in {
          to { transform: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .side-tabs ul { animation: none; transform: none; }
        }
        @media print {
          .side-tabs { display: none; }
        }
      `}</style>
    </nav>
  );
}
