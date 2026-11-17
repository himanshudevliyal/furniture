"use strict";

// Checks the SMTP settings that website form emails (contact enquiry etc.) use.
//
//   npm run test:mail                 -> only logs in to SMTP, sends nothing
//   npm run test:mail -- you@mail.com -> logs in and sends a test email there
//
// Form emails are sent in the background, so a broken SMTP login never shows
// up on the website: the form still says "sent". Run this after changing
// SMTP_* values in .env, on the server where the API runs.
import config from "../app/config/index.js";
import { mailer, MAIL_FROM } from "../app/services/mailer.js";

const to = process.argv[2];

console.log("SMTP host     :", config.smtp_host);
console.log("SMTP port     :", config.smtp_port);
console.log("SMTP user     :", config.smtp_user || "(not set)");
console.log("SMTP password :", config.smtp_password ? `set (${config.smtp_password.length} chars)` : "(not set)");
console.log("Form mails to :", config.notify_email || "(not set)");
console.log("");

try {
  await mailer.verify();
  console.log("✅ SMTP login OK");
} catch (error) {
  console.error("❌ SMTP login FAILED:", error.response || error.message);
  if (error.responseCode === 535) {
    console.error(
      "   Gmail rejected the username/password. For Google Workspace use a 16-letter\n" +
        "   App Password (Google Account → Security → 2-Step Verification → App passwords),\n" +
        "   not the normal login password, and put it in SMTP_PASSWORD.",
    );
  }
  process.exit(1);
}

if (to) {
  const info = await mailer.sendMail({
    from: MAIL_FROM,
    to,
    subject: "Natraj website – SMTP test",
    text: "If you can read this, website form emails are working.",
  });
  console.log(`✅ Test email sent to ${to} (id ${info.messageId})`);
}

process.exit(0);
