import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers/providers";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], display: "swap" });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "FoodLoop — Turn Surplus Food Into Someone's Next Meal", template: "%s | FoodLoop" },
  description:
    "FoodLoop connects restaurants, event organizers and individuals with NGOs and communities to redistribute surplus food safely, efficiently and sustainably.",
  applicationName: "FoodLoop",
  openGraph: { title: "FoodLoop", description: "Share Food. End Hunger.", type: "website" },
};

export const viewport: Viewport = { themeColor: "#123D27" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('fl-intro-seen')==='1')document.documentElement.dataset.introSeen='1'}catch(e){}" }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
