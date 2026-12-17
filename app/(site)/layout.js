import SiteHeader from "../../components/SiteHeader";
import SiteFooter from "../../components/SiteFooter";
import SideTabs from "../../components/SideTabs";
import Preloader from "../../components/Preloader";
import PreloaderReady from "../../components/PreloaderReady";
import { readContent } from "../../lib/content";

export default async function SiteLayout({ children }) {
  const data = await readContent();
  return (
    <>
      {/* First in the page so it covers everything from the first paint, as on live. */}
      <Preloader />
      <SiteHeader nav={data.nav} logoTop={data.site.logoTop} logoScrolled={data.site.logoScrolled} />
      {children}
      <SiteFooter footer={data.footer} />
      {/* Floating "Track Your Orders" / "Book Alyte Now" tabs; live defaults unless site.sideTabs is set. */}
      <SideTabs tabs={data.site.sideTabs} />
      {/* Last, so the cover only starts fading once the whole page is running and styled. */}
      <PreloaderReady />
    </>
  );
}
