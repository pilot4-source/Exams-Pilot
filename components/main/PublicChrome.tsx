"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import Navbar from "@/components/main/navbar";
import Footer from "@/components/main/footer";

type TawkApi = {
  hideWidget?: () => void;
  showWidget?: () => void;
};

export default function PublicChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    document.body.classList.toggle("admin-route", isAdminRoute);

    const tawkApi = (window as Window & { Tawk_API?: TawkApi }).Tawk_API;
    if (isAdminRoute) {
      tawkApi?.hideWidget?.();
    } else {
      tawkApi?.showWidget?.();
    }

    return () => document.body.classList.remove("admin-route");
  }, [isAdminRoute]);

  if (isAdminRoute) return <>{children}</>;

  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <Script id="tawk-to" strategy="afterInteractive">
        {`
          var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
          (function(){
            var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
            s1.async=true;
            s1.src='https://embed.tawk.to/6b19a0b43686ac4407895ba3/1k9e1ngti';
            s1.charset='UTF-8';
            s1.setAttribute('crossorigin','*');
            s0.parentNode.insertBefore(s1,s0);
          })();
        `}
      </Script>
    </>
  );
}