import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  Image as PdfImage,
  Link,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { CaseStudyData, CaseStudyProject } from "./types";
import { markdownToBlocks, truncateAtWord } from "./markdownToBlocks";

const COLORS = {
  paper: "#FFFFFF",
  navy: "#0A1428",
  slateDark: "#0F172A",
  slate: "#334155",
  muted: "#64748B",
  blue: "#2563EB",
  blueSoft: "#EFF6FF",
  blueBorder: "#BFDBFE",
  border: "#E2E8F0",
  surface: "#F8FAFC",
};

const styles = StyleSheet.create({
  page: {
    backgroundColor: COLORS.paper,
    fontFamily: "Helvetica",
    color: COLORS.slateDark,
    paddingBottom: 44,
  },
  coverBanner: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 40,
    paddingTop: 42,
    paddingBottom: 32,
  },
  coverBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#1E3A8A",
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 14,
  },
  coverBadgeText: {
    color: "#93C5FD",
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  coverName: {
    color: COLORS.paper,
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
  },
  coverRole: {
    color: "#93C5FD",
    fontSize: 13,
    marginBottom: 14,
  },
  coverMetaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  coverMetaText: {
    color: "#CBD5E1",
    fontSize: 9.5,
  },
  coverBody: {
    paddingHorizontal: 40,
    paddingTop: 26,
  },
  sectionLabel: {
    color: COLORS.blue,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 1.4,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  bioText: {
    color: COLORS.slate,
    fontSize: 10,
    lineHeight: 1.55,
    marginBottom: 20,
  },
  twoCol: {
    flexDirection: "row",
    gap: 24,
  },
  colLeft: {
    flex: 1.15,
  },
  colRight: {
    flex: 0.85,
  },
  expCard: {
    borderLeftWidth: 2,
    borderLeftColor: COLORS.blue,
    paddingLeft: 10,
    marginBottom: 11,
  },
  expTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: COLORS.slateDark,
  },
  expCompany: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 2,
  },
  pillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  pill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 4,
    paddingHorizontal: 7,
    paddingVertical: 3.5,
  },
  pillText: {
    fontSize: 8,
    color: COLORS.slate,
  },
  projectPage: {
    backgroundColor: COLORS.paper,
    fontFamily: "Helvetica",
    color: COLORS.slateDark,
    paddingHorizontal: 38,
    paddingTop: 30,
    paddingBottom: 42,
  },
  projectHeader: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 12,
    marginBottom: 14,
  },
  projectTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  projectIndex: {
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
    color: COLORS.blue,
    letterSpacing: 1.3,
    textTransform: "uppercase",
  },
  projectMeta: {
    fontSize: 8.5,
    color: COLORS.muted,
  },
  projectTitle: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: COLORS.navy,
    marginBottom: 4,
  },
  projectLink: {
    fontSize: 8.5,
    color: COLORS.blue,
    textDecoration: "none",
  },
  heroImageWrap: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
    marginBottom: 8,
  },
  heroImageStandard: {
    width: "100%",
    height: 196,
    objectFit: "cover",
  },
  heroImageSolo: {
    width: "100%",
    height: 278,
    objectFit: "cover",
  },
  subImagesRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  subImageWrap: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
  },
  subImage: {
    width: "100%",
    height: 118,
    objectFit: "cover",
  },
  subImageWide: {
    width: "100%",
    height: 126,
    objectFit: "cover",
  },
  projectBodyRow: {
    flexDirection: "row",
    gap: 18,
    marginTop: 4,
  },
  summaryCol: {
    flex: 2.1,
  },
  sideCol: {
    flex: 0.9,
    justifyContent: "flex-start",
  },
  blockHeading: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
    color: COLORS.navy,
    marginTop: 6,
    marginBottom: 3,
  },
  blockParagraph: {
    fontSize: 9,
    lineHeight: 1.45,
    color: COLORS.slate,
    marginBottom: 5,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 3.5,
    paddingRight: 4,
  },
  bulletDot: {
    width: 10,
    fontSize: 9,
    color: COLORS.blue,
    fontFamily: "Helvetica-Bold",
  },
  bulletText: {
    flex: 1,
    fontSize: 8.8,
    lineHeight: 1.4,
    color: COLORS.slate,
  },
  techBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 9,
    marginBottom: 10,
  },
  techPill: {
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2.5,
  },
  techPillText: {
    fontSize: 7.5,
    color: COLORS.blue,
    fontFamily: "Helvetica-Bold",
  },
  qrCard: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 9,
    alignItems: "center",
    backgroundColor: COLORS.paper,
  },
  qrImage: {
    width: 68,
    height: 68,
    marginBottom: 5,
  },
  qrLabel: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: COLORS.navy,
    textAlign: "center",
  },
  qrHint: {
    fontSize: 7,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 2,
  },
  contactPage: {
    backgroundColor: COLORS.paper,
    fontFamily: "Helvetica",
    color: COLORS.slateDark,
    paddingHorizontal: 42,
    paddingTop: 52,
    paddingBottom: 44,
    justifyContent: "space-between",
  },
  contactHeading: {
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: COLORS.navy,
    marginBottom: 8,
  },
  contactQuote: {
    fontSize: 11.5,
    color: COLORS.slate,
    marginBottom: 24,
    lineHeight: 1.5,
  },
  contactGrid: {
    flexDirection: "row",
    gap: 24,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 22,
  },
  contactItem: {
    marginBottom: 12,
  },
  contactItemLabel: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.blue,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  contactItemValue: {
    fontSize: 10.5,
    color: COLORS.slateDark,
  },
  contactQrBox: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    backgroundColor: COLORS.surface,
  },
  contactQrImage: {
    width: 118,
    height: 118,
    marginBottom: 8,
  },
  footer: {
    position: "absolute",
    bottom: 18,
    left: 38,
    right: 38,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 7,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 7.5,
    color: COLORS.muted,
  },
});

function formatDateRange(exp: CaseStudyData["experiences"][number]): string {
  const format = (d?: string | null) => {
    if (!d) return "";
    const date = new Date(d);
    if (Number.isNaN(date.getTime())) return d;
    return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  };
  const start = format(exp.dateStarted);
  const end = exp.isCurrentlyWorkingHere ? "Present" : format(exp.dateEnded);
  if (!start && !end) return "";
  return `${start}${start && end ? " – " : ""}${end}`;
}

function ProjectImageGrid({ imageUrls }: { imageUrls: string[] }) {
  if (imageUrls.length === 0) return null;

  if (imageUrls.length === 1) {
    return (
      <View style={[styles.heroImageWrap, { marginBottom: 14 }]}>
        <PdfImage src={imageUrls[0]} style={styles.heroImageSolo} />
      </View>
    );
  }

  if (imageUrls.length === 2) {
    return (
      <View>
        <View style={styles.heroImageWrap}>
          <PdfImage src={imageUrls[0]} style={styles.heroImageStandard} />
        </View>
        <View style={styles.subImagesRow}>
          <View style={styles.subImageWrap}>
            <PdfImage src={imageUrls[1]} style={styles.subImageWide} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View>
      <View style={styles.heroImageWrap}>
        <PdfImage src={imageUrls[0]} style={styles.heroImageStandard} />
      </View>
      <View style={styles.subImagesRow}>
        <View style={styles.subImageWrap}>
          <PdfImage src={imageUrls[1]} style={styles.subImage} />
        </View>
        <View style={styles.subImageWrap}>
          <PdfImage src={imageUrls[2]} style={styles.subImage} />
        </View>
      </View>
    </View>
  );
}

function ProjectCaseStudyPage({
  project,
  index,
  ownerName,
  siteUrl,
  singleProjectMode = false,
}: {
  project: CaseStudyProject;
  index: number;
  ownerName: string;
  siteUrl: string;
  singleProjectMode?: boolean;
}) {
  const rawBlocks = markdownToBlocks(project.summary);
  let blocks = rawBlocks;

  if (!singleProjectMode) {
    const maxChars = project.imageUrls.length === 0 ? 1800 : 880;
    const capped: typeof rawBlocks = [];
    let charCount = 0;

    for (const block of rawBlocks) {
      if (capped.length >= 11 || charCount >= maxChars) break;
      const remaining = maxChars - charCount;
      const text = truncateAtWord(block.text, remaining);
      capped.push({ ...block, text });
      charCount += text.length;
    }

    blocks = capped;
  }

  const metaParts = [
    project.year ? String(project.year) : null,
    project.platform || null,
    project.coreTech || null,
  ].filter(Boolean);

  return (
    <Page size="A4" style={styles.projectPage}>
      <View style={styles.projectHeader}>
        <View style={styles.projectTopRow}>
          <Text style={styles.projectIndex}>
            Project {String(index + 1).padStart(2, "0")}
          </Text>
          {metaParts.length > 0 && (
            <Text style={styles.projectMeta}>{metaParts.join(" · ")}</Text>
          )}
        </View>
        <Text style={styles.projectTitle}>{project.title}</Text>
        {project.linkToBuild && (
          <Link src={project.linkToBuild} style={styles.projectLink}>
            {project.linkToBuild}
          </Link>
        )}
      </View>

      <ProjectImageGrid imageUrls={project.imageUrls} />

      <View style={styles.projectBodyRow}>
        <View style={styles.summaryCol}>
          <Text style={styles.sectionLabel}>Project Overview</Text>
          {blocks.length > 0 ? (
            blocks.map((block, i) => {
              if (block.type === "heading") {
                return (
                  <Text key={i} style={styles.blockHeading} minPresenceAhead={24}>
                    {block.text}
                  </Text>
                );
              }
              if (block.type === "bullet") {
                return (
                  <View key={i} style={styles.bulletRow} wrap={false}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{block.text}</Text>
                  </View>
                );
              }
              return (
                <Text key={i} style={styles.blockParagraph}>
                  {block.text}
                </Text>
              );
            })
          ) : (
            <Text style={styles.blockParagraph}>
              View the live project or full case study online via the QR code.
            </Text>
          )}
        </View>

        <View style={styles.sideCol}>
          {project.technologies.length > 0 && (
            <View style={styles.techBox} wrap={false}>
              <Text style={[styles.sectionLabel, { marginBottom: 6 }]}>
                Tech Stack
              </Text>
              <View style={styles.pillWrap}>
                {project.technologies.slice(0, 12).map((tech) => (
                  <View key={tech} style={styles.techPill}>
                    <Text style={styles.techPillText}>{tech}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {project.qrDataUrl && (
            <View style={styles.qrCard} wrap={false}>
              <PdfImage src={project.qrDataUrl} style={styles.qrImage} />
              <Text style={styles.qrLabel}>
                {project.linkToBuild ? "Scan for Live Site" : "Scan Case Study"}
              </Text>
              <Text style={styles.qrHint}>
                {project.slug ? `/projects/${project.slug}` : siteUrl}
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.footer} fixed>
        <Text style={styles.footerText}>
          {ownerName} — Case Study Portfolio
        </Text>
        <Text
          style={styles.footerText}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />
      </View>
    </Page>
  );
}

function buildCaseStudyDocument(
  data: CaseStudyData,
  singleProjectMode = false
) {
  return (
    <Document
      title={`${data.name} — Case Studies`}
      author={data.name}
      subject="Portfolio Case Studies"
    >
      {!singleProjectMode && (
        <Page size="A4" style={styles.page}>
          <View style={styles.coverBanner}>
            {data.availability && (
              <View style={styles.coverBadge}>
                <Text style={styles.coverBadgeText}>{data.availability}</Text>
              </View>
            )}
            <Text style={styles.coverName}>{data.name}</Text>
            <Text style={styles.coverRole}>{data.role}</Text>
            <View style={styles.coverMetaRow}>
              {data.email && (
                <Text style={styles.coverMetaText}>{data.email}</Text>
              )}
              {data.address && (
                <Text style={styles.coverMetaText}>{data.address}</Text>
              )}
              <Text style={styles.coverMetaText}>{data.siteUrl}</Text>
            </View>
          </View>

          <View style={styles.coverBody}>
            {data.backgroundInformation && (
              <>
                <Text style={styles.sectionLabel}>Profile</Text>
                <Text style={styles.bioText}>
                  {truncateAtWord(data.backgroundInformation, 620)}
                </Text>
              </>
            )}

            <View style={styles.twoCol}>
              {data.experiences.length > 0 && (
                <View style={styles.colLeft}>
                  <Text style={styles.sectionLabel}>Recent Experience</Text>
                  {data.experiences.slice(0, 4).map((exp) => (
                    <View key={exp._id} style={styles.expCard} wrap={false}>
                      <Text style={styles.expTitle}>{exp.jobTitle}</Text>
                      <Text style={styles.expCompany}>
                        {exp.companyName}
                        {formatDateRange(exp)
                          ? ` · ${formatDateRange(exp)}`
                          : ""}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {data.skills.length > 0 && (
                <View style={styles.colRight}>
                  <Text style={styles.sectionLabel}>Core Technologies</Text>
                  <View style={styles.pillWrap}>
                    {data.skills.slice(0, 24).map((skill) => (
                      <View key={skill} style={styles.pill}>
                        <Text style={styles.pillText}>{skill}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          </View>

          <View style={styles.footer} fixed>
            <Text style={styles.footerText}>
              {data.name} — Selected Case Studies
            </Text>
            <Text
              style={styles.footerText}
              render={({ pageNumber, totalPages }) =>
                `Page ${pageNumber} of ${totalPages}`
              }
            />
          </View>
        </Page>
      )}

      {data.projects.map((project, index) => (
        <ProjectCaseStudyPage
          key={project._id}
          project={project}
          index={index}
          ownerName={data.name}
          siteUrl={data.siteUrl}
          singleProjectMode={singleProjectMode}
        />
      ))}

      {!singleProjectMode && (
        <Page size="A4" style={styles.contactPage}>
          <View>
            <Text style={styles.sectionLabel}>Contact &amp; Availability</Text>
            <Text style={styles.contactHeading}>Let&apos;s Work Together</Text>
            <Text style={styles.contactQuote}>
              {data.contactQuote ||
                "Available for full-stack web engineering, product architecture, and consulting."}
            </Text>

            <View style={styles.contactGrid}>
              <View style={{ flex: 1.3 }}>
                {data.email && (
                  <View style={styles.contactItem}>
                    <Text style={styles.contactItemLabel}>Email</Text>
                    <Text style={styles.contactItemValue}>{data.email}</Text>
                  </View>
                )}
                {data.phoneNumber && (
                  <View style={styles.contactItem}>
                    <Text style={styles.contactItemLabel}>Phone</Text>
                    <Text style={styles.contactItemValue}>
                      {data.phoneNumber}
                    </Text>
                  </View>
                )}
                {data.address && (
                  <View style={styles.contactItem}>
                    <Text style={styles.contactItemLabel}>Location</Text>
                    <Text style={styles.contactItemValue}>{data.address}</Text>
                  </View>
                )}
                {data.responseTime && (
                  <View style={styles.contactItem}>
                    <Text style={styles.contactItemLabel}>Response Time</Text>
                    <Text style={styles.contactItemValue}>
                      {data.responseTime}
                    </Text>
                  </View>
                )}
                {data.socials.length > 0 && (
                  <View style={styles.contactItem}>
                    <Text style={styles.contactItemLabel}>Links</Text>
                    {data.socials.slice(0, 5).map((s, i) => (
                      <Link
                        key={i}
                        src={s.url}
                        style={[styles.projectLink, { marginBottom: 3 }]}
                      >
                        {s.title}
                      </Link>
                    ))}
                  </View>
                )}
              </View>

              {data.portfolioQrDataUrl && (
                <View style={{ flex: 0.7 }}>
                  <View style={styles.contactQrBox} wrap={false}>
                    <PdfImage
                      src={data.portfolioQrDataUrl}
                      style={styles.contactQrImage}
                    />
                    <Text style={styles.qrLabel}>Interactive Portfolio</Text>
                    <Text style={styles.qrHint}>{data.siteUrl}</Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          <View style={styles.footer} fixed>
            <Text style={styles.footerText}>
              {data.name} — {data.siteUrl}
            </Text>
            <Text
              style={styles.footerText}
              render={({ pageNumber, totalPages }) =>
                `Page ${pageNumber} of ${totalPages}`
              }
            />
          </View>
        </Page>
      )}
    </Document>
  );
}

export async function renderCaseStudyPdfBuffer(
  data: CaseStudyData,
  singleProjectMode = false
): Promise<Buffer> {
  return renderToBuffer(buildCaseStudyDocument(data, singleProjectMode));
}
