import type { Metadata } from "next";
import Navbar from "../components/main/navbar";
import Footer from "../components/main/footer";
import "./globals.css";
import Script from "next/script";
import { Lato, Roboto } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import { CartProvider } from "./cart/CartProvider";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Toaster } from "react-hot-toast";

config.autoAddCss = false;

const lato = Lato({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-lato",
});

const roboto = Roboto({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ExamsPilot.com"),
  alternates: { canonical: "/" },
  title: "ExamsPilot - Certification Exam Preparation & Study Resources",
  description:
    "Prepare for certification exams with ExamsPilot. Access practice questions, study materials, and exam preparation resources for AWS, Microsoft, Cisco, CompTIA, and other IT certifications.",
  other: {
    "google-site-verification": "G52hHTXU_quYwJiRQSm8RZLQcpcy9fFortNpKlUlsf0",
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Favicon links (cache-busted) */}
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=3" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=3" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3" />
        <link rel="manifest" href="/site.webmanifest?v=3" />
        <meta name="theme-color" content="#ffffff" />
        <meta property="og:title" content="ExamsPilot – Practice Exams & Certification Prep" />
        <meta property="og:description" content="Get authentic certification exam questions and practice tests for AWS, Microsoft, and more." />
        <meta property="og:image" content="https://www.ExamsPilot.com/og-banner.jpg" />
        <meta property="og:url" content="https://www.ExamsPilot.com/" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "ExamsPilot",
              "url": "https://www.ExamsPilot.com",
              "logo": "https://www.ExamsPilot.com/logo.png",
              "sameAs": [
                "https://www.facebook.com/ExamsPilot",
                "https://www.linkedin.com/company/ExamsPilot"
              ]
            }),
          }}
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "url": "https://www.ExamsPilot.com",
              "name": "ExamsPilot",
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://www.ExamsPilot.com/exams?query={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            }),
          }}
        />

      </head>

      <body className={`${lato.variable} ${roboto.variable} ${roboto.className}`}>
        <NextTopLoader color="#65be08" showSpinner={false} />
        <CartProvider>
          <Navbar />
          {children}
          <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
          <Footer />
        </CartProvider>

        {/* Tawk chat widget */}
        {/* <Script id="tawk" strategy="afterInteractive">
          {`
            var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src='https://embed.tawk.to/68f76d0e0cfb8619514cedca/1j83840hb';
              s1.charset='UTF-8';
              s1.setAttribute('crossorigin','*');
              s0.parentNode.insertBefore(s1,s0);
            })();
          `}
        </Script> */}




   
      </body>
    </html>
  );
}
