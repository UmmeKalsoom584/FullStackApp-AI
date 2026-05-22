require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

app.post("/api/contact", async (req, res) => {
  const { subject, from, meta, body, submittedAt } = req.body;

  if (!from?.email || !from?.name || !body) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(from.email)) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  const receivedAt = submittedAt
    ? new Date(submittedAt).toLocaleString("en-US", { timeZone: "UTC" }) + " UTC"
    : new Date().toUTCString();

  const htmlBody = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 20px;">
    <tr><td>
      <table width="600" align="center" cellpadding="0" cellspacing="0"
             style="background:#fff;border-radius:8px;overflow:hidden;max-width:600px;">
        <tr>
          <td style="background:#111;padding:24px 32px;">
            <span style="color:#fff;font-size:20px;font-weight:600;letter-spacing:-0.5px;">Proxima</span>
            <span style="color:#888;font-size:14px;margin-left:12px;">New Inquiry</span>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            <h2 style="margin:0 0 24px;color:#111;font-size:22px;">
              ${subject || `New contact from ${from.name}`}
            </h2>

            <table width="100%" cellpadding="0" cellspacing="0"
                   style="border-collapse:collapse;margin-bottom:24px;">
              <tr>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#888;width:110px;font-size:13px;">Name</td>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#111;font-size:14px;">${from.name}</td>
              </tr>
              <tr>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#888;font-size:13px;">Email</td>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;font-size:14px;">
                  <a href="mailto:${from.email}" style="color:#111;text-decoration:none;">${from.email}</a>
                </td>
              </tr>
              ${meta?.company ? `
              <tr>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#888;font-size:13px;">Company</td>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#111;font-size:14px;">${meta.company}</td>
              </tr>` : ""}
              ${meta?.project ? `
              <tr>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#888;font-size:13px;">Project</td>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#111;font-size:14px;">${meta.project}</td>
              </tr>` : ""}
              ${meta?.budget ? `
              <tr>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#888;font-size:13px;">Budget</td>
                <td style="padding:10px 0;border-bottom:1px solid #f0f0f0;color:#111;font-size:14px;">${meta.budget}</td>
              </tr>` : ""}
              <tr>
                <td style="padding:10px 0;color:#888;font-size:13px;">Received</td>
                <td style="padding:10px 0;color:#111;font-size:14px;">${receivedAt}</td>
              </tr>
            </table>

            <div style="background:#f9f9f9;border-left:3px solid #111;border-radius:4px;padding:16px 20px;">
              <p style="margin:0 0 8px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:1px;">Message</p>
              <p style="margin:0;color:#333;font-size:15px;line-height:1.7;white-space:pre-line;">${body}</p>
            </div>

            <p style="margin:24px 0 0;font-size:13px;color:#aaa;">
              Reply directly to this email to respond to ${from.name}.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background:#f9f9f9;padding:16px 32px;border-top:1px solid #eee;">
            <p style="margin:0;font-size:12px;color:#bbb;">
              Sent via the contact form on your Proxima website.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const textBody = [
    subject || `New contact from ${from.name}`,
    "=".repeat(50),
    `Name:    ${from.name}`,
    `Email:   ${from.email}`,
    meta?.company ? `Company: ${meta.company}` : null,
    meta?.project ? `Project: ${meta.project}` : null,
    meta?.budget  ? `Budget:  ${meta.budget}`  : null,
    `Received: ${receivedAt}`,
    "",
    "Message:",
    body,
    "",
    `Reply to this email to respond to ${from.name}.`,
  ].filter((l) => l !== null).join("\n");

  const mailOptions = {
    from: `"Proxima Contact Form" <${process.env.GMAIL_USER}>`,
    to: process.env.CONTACT_EMAIL || process.env.GMAIL_USER,
    replyTo: `"${from.name}" <${from.email}>`,
    subject: subject || `New contact from ${from.name}`,
    html: htmlBody,
    text: textBody,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[contact] Email sent — ${from.name} <${from.email}>`);
    res.json({ success: true });
  } catch (err) {
    console.error("[contact] Send failed:", err.message);
    res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`\n  Proxima server running at http://localhost:${PORT}`);
  console.log(`  Contact endpoint:  POST http://localhost:${PORT}/api/contact\n`);
});
