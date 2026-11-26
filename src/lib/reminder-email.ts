import { COVER_PRESETS } from "@/lib/trip-presets";
import { formatUtcInTimezone } from "@/lib/reminder-schedule";

export interface DueReminderPayload {
  reminder_id: string;
  trip_id: string;
  participant_id: string;
  recipient_email: string;
  scheduled_for: string;
  attempt_count: number;
  trip_title: string;
  destination: string;
  trip_date: string;
  timezone: string;
  cover_image_path: string | null;
  participant_name: string;
}

export interface SendReminderOutcome {
  status: "sent" | "test_skipped" | "failed";
  resendMessageId?: string;
  errorMessage?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function resolveCoverUrl(coverPath: string | null): string {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  if (!coverPath) {
    return `${siteUrl}${COVER_PRESETS[0].src}`;
  }
  if (coverPath.startsWith("https://") || coverPath.startsWith("http://")) {
    return coverPath;
  }
  if (coverPath.startsWith("/") && !coverPath.startsWith("//")) {
    return `${siteUrl}${coverPath}`;
  }
  if (supabaseUrl && !coverPath.includes("..")) {
    const clean = coverPath.replace(/^\/+/, "");
    return `${supabaseUrl}/storage/v1/object/public/${clean}`;
  }
  return `${siteUrl}${COVER_PRESETS[0].src}`;
}

function getAppBaseUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return "http://localhost:3000";
}

function buildCountdownExcitement(tripDateIso: string): string {
  const diffMs = new Date(tripDateIso).getTime() - Date.now();
  if (diffMs <= 0) return "Departure is right around the corner";
  const days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  if (days === 1) return "Only 1 day left until takeoff";
  if (days <= 7) return `Just ${days} days left on the countdown`;
  return `${days} days until your journey begins`;
}

export function renderReminderEmailHtml(payload: DueReminderPayload): string {
  const tripUrl = `${getAppBaseUrl()}/trip/${payload.trip_id}`;
  const coverUrl = resolveCoverUrl(payload.cover_image_path);
  const formattedTripDate = formatUtcInTimezone(
    payload.trip_date,
    payload.timezone
  );
  const excitement = buildCountdownExcitement(payload.trip_date);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(payload.trip_title)} — WAYFAR Reminder</title>
</head>
<body style="margin:0;padding:0;background-color:#F4F0E7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#142B35;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F0E7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FAF8F4;border:1px solid rgba(20,43,53,0.12);border-radius:4px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background-color:#142B35;padding:20px 28px;text-align:center;">
              <span style="font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:0.16em;color:#F4F0E7;">
                WAYFAR
              </span>
            </td>
          </tr>

          <!-- Cover Image -->
          <tr>
            <td style="background-color:#142B35;">
              <img
                src="${escapeHtml(coverUrl)}"
                alt="${escapeHtml(payload.destination)}"
                width="600"
                style="display:block;width:100%;max-width:600px;height:280px;object-fit:cover;border:0;"
              />
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px 28px;">
              <p style="margin:0 0 8px 0;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#7C9685;">
                ${escapeHtml(excitement)}
              </p>

              <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.2;font-weight:400;color:#142B35;">
                ${escapeHtml(payload.trip_title)}
              </h1>

              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#43565E;">
                Hi ${escapeHtml(payload.participant_name)}, your countdown to
                <strong style="color:#142B35;">${escapeHtml(payload.destination)}</strong>
                is moving closer. Gather your notes, check the shared bucket list, and get ready for departure.
              </p>

              <!-- Trip Summary Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F4F0E7;border-radius:3px;border:1px solid rgba(20,43,53,0.1);margin-bottom:28px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6C7D84;">
                      Destination
                    </p>
                    <p style="margin:0 0 14px 0;font-size:15px;font-weight:600;color:#142B35;">
                      ${escapeHtml(payload.destination)}
                    </p>
                    <p style="margin:0 0 4px 0;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6C7D84;">
                      Departure Date (${escapeHtml(payload.timezone)})
                    </p>
                    <p style="margin:0;font-size:15px;font-weight:600;color:#142B35;">
                      ${escapeHtml(formattedTripDate)}
                    </p>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="border-radius:3px;background-color:#142B35;">
                    <a
                      href="${escapeHtml(tripUrl)}"
                      style="display:inline-block;padding:14px 26px;font-size:14px;font-weight:500;color:#F4F0E7;text-decoration:none;border-radius:3px;"
                    >
                      Open Trip Countdown →
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#F4F0E7;padding:18px 28px;border-top:1px solid rgba(20,43,53,0.1);font-size:12px;color:#6C7D84;">
              Sent by WAYFAR · Your shared trip countdown &amp; memory keepsake.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendReminderViaResend(
  payload: DueReminderPayload
): Promise<SendReminderOutcome> {
  const isTestMode = process.env.REMINDER_TEST_MODE !== "false";

  if (isTestMode) {
    console.log("[WAYFAR REMINDER TEST MODE] Skipped sending live email:", {
      reminderId: payload.reminder_id,
      tripId: payload.trip_id,
      recipient: payload.recipient_email,
      scheduledFor: payload.scheduled_for,
    });
    return {
      status: "test_skipped",
      resendMessageId: `test_mode_${payload.reminder_id}`,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !fromAddress) {
    return {
      status: "failed",
      errorMessage: "Missing RESEND_API_KEY or RESEND_FROM_EMAIL on server.",
    };
  }

  const html = renderReminderEmailHtml(payload);
  const excitement = buildCountdownExcitement(payload.trip_date);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [payload.recipient_email],
        subject: `${payload.trip_title} — ${excitement}`,
        html,
      }),
    });

    const body = (await response.json().catch(() => null)) as {
      id?: string;
      message?: string;
    } | null;

    if (!response.ok || !body?.id) {
      return {
        status: "failed",
        errorMessage:
          body?.message || `Resend returned HTTP ${response.status}`,
      };
    }

    return {
      status: "sent",
      resendMessageId: body.id,
    };
  } catch (err) {
    return {
      status: "failed",
      errorMessage:
        err instanceof Error ? err.message : "Network error calling Resend.",
    };
  }
}