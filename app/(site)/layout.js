import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import SideTabs from "../../components/SideTabs";
import { readContent } from "../../lib/content";

export default async function SiteLayout({ children }) {
  const data = await readContent();
  return (
    <>
      <SiteHeader nav={data.nav} logoTop={data.site.logoTop} logoScrolled={data.site.logoScrolled} />
      {children}
      <SiteFooter footer={data.footer} />
      {/* Floating "Track Your Orders" / "Book Alyte Now" tabs; live defaults unless site.sideTabs is set. */}
      <SideTabs tabs={data.site.sideTabs} />
    </>
  );
}
