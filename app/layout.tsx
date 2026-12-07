import getPageInfo from "@/sanity/lib/getPageInfo";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { urlFor } from "@/sanity/lib/image";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_SITE_NAME,
  SITE_URL,
} from "./lib/siteConfig";
import "./globals.css";
import { PostHogProvider } from "./components/PostHogProvider";
import RegisterSW from "./register-sw";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0f172a",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const pageInfo = await getPageInfo();
  const siteName = pageInfo?.name?.trim() || DEFAULT_SITE_NAME;
  const baseImage = pageInfo?.heroImage || pageInfo?.profilePic;
  const ogImageUrl = baseImage
    ? urlFor(baseImage).width(1200).height(630).url()
    : "";

  const description =
    pageInfo?.backgroundInformation?.trim().slice(0, 160) ||
    DEFAULT_DESCRIPTION;

  return {
    title: {
      template: `%s | ${siteName}`,
      default: siteName,
    },
    description,
    metadataBase: new URL(SITE_URL),
    manifest: "/manifest.webmanifest",
    alternates: {
      canonical: "/",
    },
    icons: {
      icon: "/icon",
      apple: "/apple-icon",
    },
    openGraph: {
      title: siteName,
      description,
      url: "/",
      type: "website",
      siteName,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              alt: siteName,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: siteName,
      description,
      images: ogImageUrl ? [ogImageUrl] : [],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="scrollbar-thin scrollbar-thumb-primary scrollbar-track-background scroll-smooth"
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <PostHogProvider>{children}</PostHogProvider>
        <RegisterSW />
      </body>
    </html>
  );
}
