const RAW_SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  process.env.URL ||
  "https://usama-nadeem.netlify.app";

export const SITE_URL = RAW_SITE_URL.replace(/\/+$/, "");

export const DEFAULT_SITE_NAME = "Usama Nadeem";

export const DEFAULT_DESCRIPTION =
  "Full Stack Developer specializing in React, Next.js, TypeScript, and modern AI-powered web applications.";
