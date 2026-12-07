import { SITE_URL } from "@/app/lib/siteConfig";

const baseUrl =
  process.env.NODE_ENV === "production"
    ? SITE_URL
    : process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export default baseUrl;
