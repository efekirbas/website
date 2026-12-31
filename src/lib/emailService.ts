interface EmailData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const BIDI_AND_CONTROL_SINGLE_LINE =
  /[\x00-\x1F\x7F-\x9F\u200E\u200F\u202A-\u202E\u2066-\u2069]+/g;
const BIDI_AND_CONTROL_MULTILINE =
  /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F\u200E\u200F\u202A-\u202E\u2066-\u2069]+/g;

export async function sendEmail(data: EmailData) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "efek.me Contact <onboarding@resend.dev>";

  if (!apiKey || !toEmail) {
    return { success: false, error: new Error("Email configuration missing") };
  }

  const { name, email, subject, message } = data;
  const sanitizedName = name.replace(BIDI_AND_CONTROL_SINGLE_LINE, " ").trim();
  const sanitizedEmail = email.replace(BIDI_AND_CONTROL_SINGLE_LINE, "").trim();
  const sanitizedSubject = subject
    .replace(BIDI_AND_CONTROL_SINGLE_LINE, " ")
    .trim();
  const sanitizedMessage = message
    .replace(/\r\n?/g, "\n")
    .replace(BIDI_AND_CONTROL_MULTILINE, "")
    .trim();

  if (!sanitizedEmail || /[\s,;<>]/.test(sanitizedEmail)) {
    return { success: false, error: new Error("Invalid reply-to address") };
  }

  const safeName = escapeHtml(sanitizedName);
  const safeEmail = escapeHtml(sanitizedEmail);
  const safeSubject = escapeHtml(sanitizedSubject);
  const safeMessage = escapeHtml(sanitizedMessage).replace(/\n/g, "<br>");

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Contact Form Message</title>
      </head>
      <body style="
        font-family: system-ui, -apple-system, sans-serif;
        line-height: 1.6;
        margin: 0;
        padding: 0;
        background-color: hsl(0, 0%, 9%);
        color: hsl(0, 0%, 100%);
      ">
        <div style="
          max-width: 600px;
          margin: 40px auto;
          padding: 24px;
          background-color: hsl(0, 0%, 11%);
          border-radius: 12px;
          border: 1px solid hsl(0, 0%, 18%);
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.2);
        ">
          <div style="
            display: flex;
            flex-direction: column;
            gap: 16px;
            padding-bottom: 24px;
            border-bottom: 1px solid hsl(0, 0%, 18%);
            margin-bottom: 24px;
          ">
            <h2 style="
              margin: 0;
              color: hsl(0, 0%, 100%);
              font-size: 24px;
              font-weight: 600;
            ">New Message Received</h2>
            <p style="
              margin: 0;
              color: hsl(0, 0%, 45%);
              font-size: 16px;
            ">You have a new message from efek.me contact form.</p>
          </div>

          <div style="
            display: flex;
            flex-direction: column;
            gap: 20px;
          ">
            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div style="
                font-weight: 500;
                color: hsl(0, 0%, 100%);
                font-size: 14px;
              ">From</div>
              <div style="
                padding: 12px;
                background-color: hsl(0, 0%, 13%);
                border: 1px solid hsl(0, 0%, 18%);
                border-radius: 6px;
                color: hsl(0, 0%, 100%);
                font-size: 15px;
              ">${safeName} (${safeEmail})</div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div style="
                font-weight: 500;
                color: hsl(0, 0%, 100%);
                font-size: 14px;
              ">Subject</div>
              <div style="
                padding: 12px;
                background-color: hsl(0, 0%, 13%);
                border: 1px solid hsl(0, 0%, 18%);
                border-radius: 6px;
                color: hsl(0, 0%, 100%);
                font-size: 15px;
              ">${safeSubject}</div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div style="
                font-weight: 500;
                color: hsl(0, 0%, 100%);
                font-size: 14px;
              ">Message</div>
              <div style="
                padding: 12px;
                background-color: hsl(0, 0%, 13%);
                border: 1px solid hsl(0, 0%, 18%);
                border-radius: 6px;
                color: hsl(0, 0%, 100%);
                font-size: 15px;
                white-space: pre-wrap;
              ">${safeMessage}</div>
            </div>
          </div>

          <div style="
            margin-top: 24px;
            padding-top: 24px;
            border-top: 1px solid hsl(0, 0%, 18%);
            color: hsl(0, 0%, 45%);
            font-size: 14px;
            text-align: center;
          ">
            <p style="margin: 0;">To reply to this message, simply reply to this email.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
New Message from efek.me Contact Form

From: ${sanitizedName} (${sanitizedEmail})
Subject: ${sanitizedSubject}

Message:
${sanitizedMessage}

---
To reply, simply reply to this email.
  `.trim();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: sanitizedEmail,
        subject: `New Message: ${sanitizedSubject}`,
        text: textContent,
        html: htmlContent,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error("Resend API error:", response.status);
      return {
        success: false,
        error: new Error(`Resend API returned status ${response.status}`),
      };
    }

    return { success: true };
  } catch (error) {
    console.error(
      "Email sending error:",
      error instanceof Error ? error.message : "Unknown email error",
    );
    return { success: false, error };
  }
}
