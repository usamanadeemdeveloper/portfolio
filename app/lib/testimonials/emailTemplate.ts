function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type ReviewEmailParams = {
  reviewerName: string;
  role: string;
  company?: string;
  email?: string;
  projectTitles?: string[];
  avatarUrl?: string;
  quote: string;
  approveUrl: string;
  rejectUrl: string;
  studioUrl: string;
};

export function buildReviewEmailHtml(params: ReviewEmailParams): string {
  const {
    reviewerName,
    role,
    company,
    email,
    projectTitles,
    avatarUrl,
    quote,
    approveUrl,
    rejectUrl,
    studioUrl,
  } = params;

  const safeName = escapeHtml(reviewerName);
  const safeRoleLine = escapeHtml(
    [role, company].filter(Boolean).join(" · ")
  );
  const safeQuote = escapeHtml(quote).replace(/\n/g, "<br />");
  const safeProject =
    projectTitles && projectTitles.length > 0
      ? escapeHtml(projectTitles.join(", "))
      : "";
  const safeEmail = email ? escapeHtml(email) : "";
  const safeAvatarUrl = avatarUrl ? escapeHtml(avatarUrl) : "";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Testimonial Pending Approval</title>
  </head>
  <body style="margin:0;padding:0;background-color:#060d1c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#060d1c;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#0a1428;border:1px solid rgba(255,255,255,0.12);border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
            <!-- Top Accent -->
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#2563eb,#60a5fa,#2563eb);"></td>
            </tr>

            <!-- Header -->
            <tr>
              <td style="padding:28px 32px 16px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;color:#60a5fa;">
                  Portfolio Review Request
                </p>
                <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#ffffff;">
                  New Testimonial Awaiting Your Approval
                </h1>
                <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#94a3b8;">
                  Someone submitted a review from your portfolio frontend. It stays hidden until you approve it.
                </p>
              </td>
            </tr>

            <!-- Quote Card -->
            <tr>
              <td style="padding:8px 32px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0f1d38;border:1px solid rgba(96,165,250,0.22);border-radius:16px;">
                  <tr>
                    <td style="padding:22px 24px;">
                      ${
                        safeProject
                          ? `<p style="margin:0 0 12px;display:inline-block;padding:4px 10px;border-radius:999px;background-color:rgba(37,99,235,0.2);border:1px solid rgba(96,165,250,0.3);font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#93c5fd;">
                              Project: ${safeProject}
                            </p>`
                          : ""
                      }
                      <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#e2e8f0;">
                        &ldquo;${safeQuote}&rdquo;
                      </p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;">
                        <tr>
                          ${
                            safeAvatarUrl
                              ? `<td width="52" valign="middle" style="padding-right:12px;">
                                  <img src="${safeAvatarUrl}" alt="${safeName}" width="44" height="44" style="width:44px;height:44px;border-radius:999px;object-fit:cover;display:block;border:1px solid rgba(96,165,250,0.35);" />
                                </td>`
                              : ""
                          }
                          <td valign="middle">
                            <p style="margin:0;font-size:15px;font-weight:700;color:#ffffff;">
                              ${safeName}
                            </p>
                            <p style="margin:3px 0 0;font-size:13px;color:#94a3b8;">
                              ${safeRoleLine}
                            </p>
                            ${
                              safeEmail
                                ? `<p style="margin:4px 0 0;font-size:12px;color:#60a5fa;">${safeEmail}</p>`
                                : ""
                            }
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Action Buttons -->
            <tr>
              <td style="padding:0 32px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td align="left" style="padding-bottom:12px;">
                      <a href="${approveUrl}" style="display:inline-block;padding:13px 24px;border-radius:12px;background-color:#2563eb;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none;margin-right:10px;">
                        Approve &amp; Publish
                      </a>
                      <a href="${rejectUrl}" style="display:inline-block;padding:13px 22px;border-radius:12px;background-color:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;font-size:14px;font-weight:600;text-decoration:none;">
                        Reject &amp; Delete
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#64748b;">
                  Links expire in 14 days. You can also edit or manage this entry anytime in
                  <a href="${studioUrl}" style="color:#60a5fa;text-decoration:underline;">Sanity Studio</a>.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function buildModerationResultHtml(params: {
  title: string;
  message: string;
  variant: "success" | "danger" | "error";
  portfolioUrl: string;
}): string {
  const accent =
    params.variant === "success"
      ? "#10b981"
      : params.variant === "danger"
        ? "#f59e0b"
        : "#ef4444";

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(params.title)}</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0a1428;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f8fafc;padding:24px;">
    <div style="max-width:460px;width:100%;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:32px;text-align:center;">
      <div style="width:12px;height:12px;border-radius:999px;background:${accent};margin:0 auto 16px;"></div>
      <h1 style="margin:0 0 10px;font-size:22px;font-weight:700;color:#ffffff;">${escapeHtml(params.title)}</h1>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#94a3b8;">${escapeHtml(params.message)}</p>
      <a href="${escapeHtml(params.portfolioUrl)}/#testimonials" style="display:inline-block;padding:11px 22px;border-radius:12px;background:#2563eb;color:#ffffff;font-size:13px;font-weight:600;text-decoration:none;">
        View Portfolio Testimonials
      </a>
    </div>
  </body>
</html>`;
}
