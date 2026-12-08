export type ReferralProfile = {
  name: string;
  company?: string;
  role?: string;
};

export const REFERRAL_PROFILES: Record<string, ReferralProfile> = {
  "waleed-ahmed": {
    name: "Waleed Ahmed",
  },
  "hammad-tariq": {
    name: "Hammad Tariq",
    company: "True Refined Solutions",
    role: "Founder / Owner",
  },
  "sharjeel-baig": {
    name: "Sharjeel Baig",
    company: "Digital Gravity",
    role: "Team Lead",
  },
  "shahzad-iqbal": {
    name: "Shahzad Iqbal",
    company: "Stepway",
    role: "Founder / Owner",
  },
};

export function normalizeReferralSlug(raw?: string | null): string | null {
  const slug = raw?.trim().toLowerCase();
  if (!slug) return null;
  return Object.prototype.hasOwnProperty.call(REFERRAL_PROFILES, slug)
    ? slug
    : null;
}

export function getReferralProfile(raw?: string | null): {
  slug: string;
  profile: ReferralProfile;
} | null {
  const slug = normalizeReferralSlug(raw);
  if (!slug) return null;
  return { slug, profile: REFERRAL_PROFILES[slug] };
}
