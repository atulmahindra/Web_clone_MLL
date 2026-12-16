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
          href="https://fonts.googleapis.com/css2?family=Georama:wdth,wght@112.5,300;112.5,400;112.5,600&display=swap"
          rel="stylesheet"
        />
        <style>{`html { font-size: clamp(13px, 0.35vw + 12px, 16px); }`}</style>
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
