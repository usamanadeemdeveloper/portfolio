import { NextRequest, NextResponse } from "next/server";
import { renderCaseStudyPdfBuffer } from "@/app/lib/pdf/CaseStudyDocument";
import { getCaseStudyData, toSafeSlug } from "@/app/lib/pdf/getCaseStudyData";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slugParam = searchParams.get("slug")?.trim() || null;
    const download = searchParams.get("download") === "1";

    const data = await getCaseStudyData(slugParam);
    if (!data) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const buffer = await renderCaseStudyPdfBuffer(data, Boolean(slugParam));

    const filename = slugParam
      ? `${toSafeSlug(slugParam)}-case-study.pdf`
      : `${toSafeSlug(data.name)}-case-studies.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to generate case study PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate case study PDF" },
      { status: 500 }
    );
  }
}
