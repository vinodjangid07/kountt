import { Resend } from "resend";
import QRCode from "qrcode";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getFromEmail(): string {
  return process.env.RESEND_FROM_EMAIL || "Kountt <onboarding@resend.dev>";
}

function wrapEmailShell({
  accentColor,
  badgeText,
  badgeBg,
  badgeColor,
  badgeBorder,
  bodyHtml,
}: {
  accentColor: string;
  badgeText: string;
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
  bodyHtml: string;
}): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body style="margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #111827; -webkit-font-smoothing: antialiased;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f4f4f5; padding: 36px 16px;">
          <tr>
            <td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; background-color: #ffffff; border: 1px solid #e4e4e7; border-radius: 16px; overflow: hidden;">
                <tr>
                  <td style="height: 4px; background-color: ${accentColor}; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
                <tr>
                  <td style="padding: 26px 32px 20px; border-bottom: 1px solid #f4f4f5;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="font-size: 20px; font-weight: 700; letter-spacing: -0.04em;">
                          <span style="color: #1d4ed8;">koun</span><span style="color: #111827;">tt</span>
                        </td>
                        <td align="right">
                          <span style="display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder};">
                            ${escapeHtml(badgeText)}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 28px 32px 32px;">
                    ${bodyHtml}
                  </td>
                </tr>
                <tr>
                  <td style="padding: 18px 32px; background-color: #fafafa; border-top: 1px solid #f4f4f5; font-size: 12px; color: #71717a;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td>Kountt Event Pass</td>
                        <td align="right" style="color: #a1a1aa;">Automated ticket notice</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
  `;
}

export async function sendApprovalEmail(params: {
  to: string;
  participantName: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  statusUrl: string;
  ticketToken: string | null;
  qrEnabled: boolean;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, skipped: true };

  const attachments: Array<{
    filename: string;
    content: Buffer;
    contentId?: string;
  }> = [];

  const hasQr = Boolean(params.qrEnabled && params.ticketToken);

  if (params.qrEnabled && params.ticketToken) {
    const qrBuffer = await QRCode.toBuffer(params.ticketToken, {
      width: 260,
      margin: 2,
    });
    attachments.push({
      filename: "ticket-qr.png",
      content: qrBuffer,
      contentId: "ticket-qr",
    });
  }

  const formattedDate = new Date(params.eventDate).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const shortToken = params.ticketToken
    ? params.ticketToken.slice(0, 8).toUpperCase()
    : null;

  const stubHtml = hasQr
    ? `
      <tr>
        <td style="padding: 24px; border-top: 1px dashed #d4d4d8; text-align: center; background-color: #ffffff;">
          <p style="margin: 0 0 14px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #525866;">
            Gate Check-in QR Ticket
          </p>
          <div style="display: inline-block; padding: 10px; border: 1px solid #e4e4e7; border-radius: 14px; background-color: #ffffff;">
            <img src="cid:ticket-qr" alt="Entry QR Ticket" width="204" height="204" style="display: block; border-radius: 8px;" />
          </div>
          ${
            shortToken
              ? `<p style="margin: 14px 0 4px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; color: #111827;">PASS #${escapeHtml(shortToken)}</p>`
              : ""
          }
          <p style="margin: 4px 0 0; font-size: 12px; color: #71717a;">
            Single-use ticket. Present this code at the gate for entry.
          </p>
        </td>
      </tr>
    `
    : `
      <tr>
        <td style="padding: 20px 24px; border-top: 1px dashed #d4d4d8; background-color: #ffffff;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px;">
            <tr>
              <td style="padding: 14px 16px;">
                <p style="margin: 0; font-size: 13px; font-weight: 600; color: #047857;">Confirmed Guest List Entry</p>
                <p style="margin: 4px 0 0; font-size: 12px; line-height: 1.5; color: #065f46;">
                  Your seat is confirmed. No QR scan is required at the door for this event.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `;

  const bodyHtml = `
    <h1 style="margin: 0 0 8px; font-size: 24px; font-weight: 700; letter-spacing: -0.03em; color: #111827;">
      You're in, ${escapeHtml(params.participantName)}.
    </h1>
    <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.55; color: #525866;">
      Your pass for <strong style="color: #111827;">${escapeHtml(params.eventTitle)}</strong> is ready. Keep this email handy for check-in.
    </p>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border: 1px solid #e4e4e7; border-radius: 14px; overflow: hidden; background-color: #fafafa;">
      <tr>
        <td style="padding: 22px 24px;">
          <p style="margin: 0 0 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #1d4ed8;">
            ${hasQr ? "Approved Pass" : "Confirmed Pass"}
          </p>
          <p style="margin: 0 0 18px; font-size: 20px; font-weight: 700; letter-spacing: -0.02em; color: #111827;">
            ${escapeHtml(params.eventTitle)}
          </p>

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr>
              <td width="50%" valign="top" style="padding-right: 12px; padding-bottom: 12px;">
                <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #8b909a;">When</p>
                <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(formattedDate)}</p>
              </td>
              <td width="50%" valign="top" style="padding-left: 12px; padding-bottom: 12px;">
                <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #8b909a;">Where</p>
                <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(params.venue)}</p>
              </td>
            </tr>
            <tr>
              <td width="50%" valign="top" style="padding-right: 12px;">
                <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #8b909a;">Pass Holder</p>
                <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600; color: #111827;">${escapeHtml(params.participantName)}</p>
              </td>
              <td width="50%" valign="top" style="padding-left: 12px;">
                <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #8b909a;">Admit</p>
                <p style="margin: 4px 0 0; font-size: 13px; font-weight: 600; color: #111827;">1 Guest</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
      ${stubHtml}
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top: 24px;">
      <tr>
        <td align="center">
          <a href="${escapeHtml(params.statusUrl)}" style="display: inline-block; background-color: #1d4ed8; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-size: 14px; font-weight: 600; letter-spacing: -0.01em;">
            Open Interactive Ticket &rarr;
          </a>
        </td>
      </tr>
    </table>
  `;

  await resend.emails.send({
    from: getFromEmail(),
    to: params.to,
    subject: `Approved: ${params.eventTitle}`,
    html: wrapEmailShell({
      accentColor: "#1d4ed8",
      badgeText: hasQr ? "Approved Pass" : "Confirmed",
      badgeBg: "#ecfdf5",
      badgeColor: "#047857",
      badgeBorder: "#a7f3d0",
      bodyHtml,
    }),
    attachments: attachments.length > 0 ? attachments : undefined,
  });

  return { sent: true };
}

export async function sendRejectionEmail(params: {
  to: string;
  participantName: string;
  eventTitle: string;
  reason: string | null;
  statusUrl: string;
}) {
  const resend = getResendClient();
  if (!resend) return { sent: false, skipped: true };

  const reasonBlock = params.reason
    ? `
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 20px 0; background-color: #fef2f2; border: 1px solid #fecaca; border-radius: 12px;">
        <tr>
          <td style="padding: 16px 18px;">
            <p style="margin: 0 0 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: #b91c1c;">
              Organizer Note
            </p>
            <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #991b1b;">
              ${escapeHtml(params.reason)}
            </p>
          </td>
        </tr>
      </table>
    `
    : "";

  const bodyHtml = `
    <h1 style="margin: 0 0 8px; font-size: 22px; font-weight: 700; letter-spacing: -0.03em; color: #111827;">
      Registration update, ${escapeHtml(params.participantName)}
    </h1>
    <p style="margin: 0 0 18px; font-size: 15px; line-height: 1.55; color: #525866;">
      Unfortunately, your registration for <strong style="color: #111827;">${escapeHtml(params.eventTitle)}</strong> was not approved.
    </p>

    ${reasonBlock}

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top: 24px;">
      <tr>
        <td align="center">
          <a href="${escapeHtml(params.statusUrl)}" style="display: inline-block; background-color: #ffffff; color: #111827; border: 1px solid #d4d4d8; text-decoration: none; padding: 11px 22px; border-radius: 10px; font-size: 14px; font-weight: 600;">
            View Registration Status
          </a>
        </td>
      </tr>
    </table>
  `;

  await resend.emails.send({
    from: getFromEmail(),
    to: params.to,
    subject: `Registration Update: ${params.eventTitle}`,
    html: wrapEmailShell({
      accentColor: "#b91c1c",
      badgeText: "Not Approved",
      badgeBg: "#fef2f2",
      badgeColor: "#b91c1c",
      badgeBorder: "#fecaca",
      bodyHtml,
    }),
  });

  return { sent: true };
}
