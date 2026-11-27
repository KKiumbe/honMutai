import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `${site.name} — ${site.seat} 2027`, template: `%s · ${site.shortName}` },
  description: `${site.slogan}. ${site.name} is seeking to serve the people of Ainamoi Constituency, ${site.county}. Share your views, follow engagements and join the movement. ${site.hashtag}`,
  openGraph: { title: `${site.name} — ${site.seat} 2027`, description: `${site.slogan} ${site.hashtag}`, type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Poppins:wght@700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
