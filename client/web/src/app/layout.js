import localFont from "next/font/local";

import "./globals.css";

import Navbar from "@/components/navbar";
import SiteFooter from "@/components/site-footer";
import QueryProvider from "@/providers/query-client-provider";
import { NuqsProvider } from "@/providers/nuqs-provider";
import ProductProvider from "@/providers/product-povider";
import CartSidebar from "@/components/ui/cart-sidebar";
import PinboardSidebar from "@/components/pinboard/pinboard-sidebar";
import { Toaster } from "sonner";
import { GoogleAnalytics } from "@next/third-parties/google";
import FloatingCta from "@/components/cta";
import FooterCta from "@/components/footer-cta";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Open Sans (same family as krost.com.au), self-hosted variable font: one file
// covers every weight from 300 to 800, so 400/500/600/700 all render true.
const openSans = localFont({
  src: [
    {
      path: "../../public/font/open-sans/OpenSans-Variable-latin.woff2",
      weight: "300 800",
      style: "normal",
    },
    {
      path: "../../public/font/open-sans/OpenSans-Italic-Variable-latin.woff2",
      weight: "300 800",
      style: "italic",
    },
  ],
  variable: "--font-open-sans",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Natraj Furniture",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Modern office furniture, workstations, seating, storage, and customized workspace solutions by Natraj Furniture.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console and Bing Webmaster Tools site verification.
  verification: {
    google: "aDK1gkxFO-BZp8gIKRX28WAzId-fPEr45vqVS2kOegY",
    other: { "msvalidate.01": "6E72AC23AE4D4B73804848E30B8EACDA" },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${openSans.variable} h-full antialiased`}>
      <head>
        {/* Google Tag Manager */}
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PMT4HKG2"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'AW-11432116389');
`,
          }}
        />
      </head>
     <body
        className="min-h-full flex flex-col font-sans"
        suppressHydrationWarning
      >
      <ProductProvider>

        <QueryProvider>
          <NuqsProvider>
            <Navbar />
            {children}
            <FooterCta />
            <SiteFooter />
            <FloatingCta />
            <CartSidebar />
            <PinboardSidebar />
            <Toaster position="top-center" />
          </NuqsProvider>
        </QueryProvider>
</ProductProvider>
      </body>
      <GoogleAnalytics gaId="G-E85V524NH7" />
    </html>
  );
}