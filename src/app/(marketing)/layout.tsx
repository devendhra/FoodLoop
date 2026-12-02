import { MarketingNavbar } from "@/components/layout/marketing-navbar";
import { MarketingFooter } from "@/components/layout/marketing-footer";
import { SmoothScroll } from "@/components/animations/smooth-scroll";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <SmoothScroll />
      <MarketingNavbar />
      <main id="main" className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
