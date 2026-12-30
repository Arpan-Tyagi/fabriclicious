import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/account",
          "/account/",
          "/checkout",
          "/checkout/",
          "/login",
          "/onboarding",
        ],
      },
    ],
    sitemap: "https://www.fabriclicious.com/sitemap.xml",
  };
}
