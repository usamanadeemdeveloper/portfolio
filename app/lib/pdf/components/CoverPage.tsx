import React from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { CaseStudyData } from "../types";
import { truncateAtWord } from "../markdownToBlocks";
import { styles } from "../styles";
import { PdfFooter } from "./PdfFooter";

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
  return `${start}${start && end ? " - " : ""}${end}`;
}

export function CoverPage({ data }: { data: CaseStudyData }) {
  return (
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
          {data.email && <Text style={styles.coverMetaText}>{data.email}</Text>}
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
                    {formatDateRange(exp) ? ` · ${formatDateRange(exp)}` : ""}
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

      <PdfFooter label={`${data.name} — Selected Case Studies`} />
    </Page>
  );
}
