import React from "react";
import { Image as PdfImage, Link, Page, Text, View } from "@react-pdf/renderer";
import { CaseStudyData } from "../types";
import { styles } from "../styles";
import { PdfFooter } from "./PdfFooter";

export function ContactPage({ data }: { data: CaseStudyData }) {
  return (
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
                <Text style={styles.contactItemValue}>{data.phoneNumber}</Text>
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
                <Text style={styles.contactItemValue}>{data.responseTime}</Text>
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

      <PdfFooter label={`${data.name} : ${data.siteUrl}`} />
    </Page>
  );
}
