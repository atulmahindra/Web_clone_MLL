import HoverCarousel from "./blocks/HoverCarousel";

// "Solutions That Drive Progress" on the home page. On live it is the same moving row of photo
// cards as Investor Relations' outlook, with taller cards and three lines of text on hover.
export default function SolutionsSection({ block }) {
  const { headingAccent, heading, items = [], interval } = block;
  return (
    <HoverCarousel
      block={{
        variant: "tall",
        accent: headingAccent,
        heading,
        lined: false,
        interval,
        items: items.map((it) => ({ image: it.image, icon: it.icon, label: it.title, text: it.text, href: it.href })),
      }}
    />
  );
}
