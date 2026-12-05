import React from "react";
import { Document, renderToBuffer } from "@react-pdf/renderer";
import { CaseStudyData } from "./types";
import { CoverPage } from "./components/CoverPage";
import { ProjectCaseStudyPage } from "./components/ProjectCaseStudyPage";
import { ContactPage } from "./components/ContactPage";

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
      {!singleProjectMode && <CoverPage data={data} />}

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

      {!singleProjectMode && <ContactPage data={data} />}
    </Document>
  );
}

export async function renderCaseStudyPdfBuffer(
  data: CaseStudyData,
  singleProjectMode = false
): Promise<Buffer> {
  return renderToBuffer(buildCaseStudyDocument(data, singleProjectMode));
}
