import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api",
        "/cart",
        "/checkout",
        "/login",
        "/success",
        "/test-email",
        "/admin",
      ],
    },

    sitemap: "https://www.examspilot.com/sitemap.xml",
    host: "https://www.examspilot.com",
  };
}