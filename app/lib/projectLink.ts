export type ProjectStatus = "live" | "paused" | "private";

export type ProjectLinkKind =
  | "live"
  | "code"
  | "store"
  | "paused"
  | "private"
  | "none";

export type ProjectLink = {
  kind: ProjectLinkKind;
  /** Only set when the link is safe and useful to open. */
  href: string | null;
  label: string | null;
  /** Why there is no link, for private and paused projects. */
  note: string | null;
};

const UNAVAILABLE: Record<"paused" | "private", ProjectLink> = {
  paused: {
    kind: "paused",
    href: null,
    label: "Demo temporarily offline",
    note: "The live demo is offline for now. The full story is in this case study.",
  },
  private: {
    kind: "private",
    href: null,
    label: "Private project",
    note: "This was private work, so there is no public link. The full story is in this case study.",
  },
};

function parseHttpUrl(raw?: string | null): URL | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function isHost(url: URL, domain: string): boolean {
  return url.hostname === domain || url.hostname.endsWith(`.${domain}`);
}

/**
 * Decides what a visitor can do with a project's link. The status set in
 * Studio wins over the URL, so a paused demo can keep its address and come
 * back by switching the status to "live".
 */
export function getProjectLink(project: {
  linkToBuild?: string | null;
  status?: string | null;
}): ProjectLink {
  const { status } = project;
  if (status === "private" || status === "paused") {
    return UNAVAILABLE[status];
  }

  const url = parseHttpUrl(project.linkToBuild);
  if (!url) return { kind: "none", href: null, label: null, note: null };

  // Older entries used made-up addresses such as "https://private-company-project.com".
  if (url.hostname.startsWith("private-")) {
    return UNAVAILABLE.private;
  }

  const href = url.toString();
  if (isHost(url, "github.com")) {
    return { kind: "code", href, label: "View Code", note: null };
  }
  if (isHost(url, "agensi.io")) {
    return { kind: "store", href, label: "Get it on Agensi", note: null };
  }
  return { kind: "live", href, label: "Visit Live Site", note: null };
}
