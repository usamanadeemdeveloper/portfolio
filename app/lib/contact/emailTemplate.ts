function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export type ContactEmailParams = {
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
};

export function buildContactEmailHtml(params: ContactEmailParams): string {
  const safeName = escapeHtml(params.senderName);
  const safeEmail = escapeHtml(params.senderEmail);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, "<br />");

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry</title>
  </head>
  <body style="margin:0;padding:0;background-color:#060d1c;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#060d1c;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#0a1428;border:1px solid rgba(255,255,255,0.12);border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#2563eb,#60a5fa,#2563eb);"></td>
            </tr>
            <tr>
              <td style="padding:28px 32px 16px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.24em;text-transform:uppercase;color:#60a5fa;">
                  Portfolio Contact Inquiry
                </p>
                <h1 style="margin:0;font-size:20px;line-height:1.35;font-weight:700;color:#ffffff;">
                  ${safeSubject}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0f1d38;border:1px solid rgba(96,165,250,0.22);border-radius:16px;">
                  <tr>
                    <td style="padding:22px 24px;">
                      <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#e2e8f0;">
                        ${safeMessage}
                      </p>
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid rgba(255,255,255,0.08);padding-top:14px;">
                        <tr>
                          <td>
                            <p style="margin:0;font-size:14px;font-weight:700;color:#ffffff;">
                              ${safeName}
                            </p>
                            <p style="margin:3px 0 0;font-size:13px;color:#60a5fa;">
                              ${safeEmail}
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
                <p style="margin:14px 0 0;font-size:12px;color:#64748b;">
                  Hit Reply in your inbox to respond directly to ${safeName}.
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
