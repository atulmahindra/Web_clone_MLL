export const metadata = {
  title: "Your Company",
  description: "Your Company website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks that scripts run, so entrance animations can start hidden (as on the live site)
            without hiding anything for visitors whose browser doesn't run JavaScript. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preload" href="/fonts/GeoramaSemiExpanded-Regular.woff" as="font" type="font/woff" crossOrigin="anonymous" />
        {/* The site font, the same single file mahindralogistics.com uses (Georama Semi Expanded, regular;
            SIL Open Font License). There is deliberately only one weight: bold text (600+) is drawn by the
            browser from the regular face, exactly as on the live site, and 500 renders as regular.
            Root size for all rem units: 13px on small phones up to 16px on desktop (at the browser's
            default 16px). Percentages also follow the visitor's own browser text-size setting. */}
        <style>{`
          @font-face {
            font-family: "Georama";
            src: url("/fonts/GeoramaSemiExpanded-Regular.woff") format("woff");
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }
          /* DM Sans bold (Google Fonts, SIL Open Font License, Latin subset): live uses it only for
             the home banner's "Know More" buttons. Loaded only when a page uses it. */
          @font-face {
            font-family: "DM Sans";
            src: url("/fonts/DMSans-Bold-latin.woff2") format("woff2");
            font-weight: 700;
            font-style: normal;
            font-display: swap;
          }
          /* Georama at normal width (Google Fonts, SIL Open Font License, Latin subset, regular):
             live sets the footer's column links in it, narrower than the site font above. */
          @font-face {
            font-family: "Georama Text";
            src: url("/fonts/Georama-Regular-latin.woff2") format("woff2");
            font-weight: 400;
            font-style: normal;
            font-display: swap;
          }
          html { font-size: clamp(81.25%, 75% + 0.35vw, 100%); }
          /* Same text rendering as the live site: on macOS this draws the browser-made bold heavier,
             which is how headings, tabs and figures look there. */
          body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
          /* Entrance animations (Elementor's fadeInUp: 1.25s, moves up by its own height). */
          html.js .fx:not(.fx-in) { opacity: 0; }
          .fx-in.fx-up { animation: fx-fade-in-up 1.25s ease both; animation-delay: var(--fx-delay, 0s); }
          .fx-in.fx-fade { animation: fx-fade-in 1.25s ease both; animation-delay: var(--fx-delay, 0s); }
          @keyframes fx-fade-in-up { from { opacity: 0; transform: translate3d(0, 100%, 0); } to { opacity: 1; transform: none; } }
          @keyframes fx-fade-in { from { opacity: 0; } to { opacity: 1; } }
          @media (prefers-reduced-motion: reduce) {
            html.js .fx:not(.fx-in) { opacity: 1; }
            .fx-in.fx-up, .fx-in.fx-fade { animation: none; }
          }
        `}</style>
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
