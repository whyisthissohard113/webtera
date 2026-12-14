export default function ResourceHints() {
  return (
    <>
      {/* Fonts are self-hosted by next/font, so the Google Fonts preconnects
          that used to live here only opened unused connections. */}
      <link rel="dns-prefetch" href="https://dev.to" />
      <link rel="dns-prefetch" href="https://res.cloudinary.com" />
    </>
  );
}
