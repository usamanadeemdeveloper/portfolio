import React from "react";
import { Image as PdfImage, Link, Page, Text, View } from "@react-pdf/renderer";
import type { ProjectLinkKind } from "@/app/lib/projectLink";
import { CaseStudyProject } from "../types";
import { markdownToBlocks, truncateAtWord } from "../markdownToBlocks";
import { styles } from "../styles";
import { PdfFooter } from "./PdfFooter";

const QR_LABELS: Partial<Record<ProjectLinkKind, string>> = {
  live: "Scan for Live Site",
  code: "Scan for Code",
  store: "Scan for Agensi",
};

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

export function ProjectCaseStudyPage({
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
        {project.link.href ? (
          <Link src={project.link.href} style={styles.projectLink}>
            {project.link.href}
          </Link>
        ) : (
          project.link.label && (
            <Text style={styles.projectMeta}>{project.link.label}</Text>
          )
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
                {QR_LABELS[project.link.kind] ?? "Scan Case Study"}
              </Text>
              <Text style={styles.qrHint}>
                {project.slug ? `/projects/${project.slug}` : siteUrl}
              </Text>
            </View>
          )}
        </View>
      </View>

      <PdfFooter label={`${ownerName} — Case Study Portfolio`} />
    </Page>
  );
}
