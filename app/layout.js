export const metadata = {
  title: "Your Company",
  description: "Your Company website",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Georama:wdth,wght@112.5,300;112.5,400;112.5,500;112.5,600;112.5,700&display=swap"
          rel="stylesheet"
        />
        {/* Root size for all rem units: 13px on small phones up to 16px on desktop (at the browser's
            default 16px). Percentages also follow the visitor's own browser text-size setting. */}
        <style>{`html { font-size: clamp(81.25%, 75% + 0.35vw, 100%); }`}</style>
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
