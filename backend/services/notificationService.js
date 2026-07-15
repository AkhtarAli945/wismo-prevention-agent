const axios = require("axios");

/**
 * Sends a proactive notification to a customer. Supports three modes via
 * NOTIFICATION_MODE env var:
 *  - "mock"   (default): logs the message to console, no external call. Safe for demos.
 *  - "resend": sends a real email via Resend's API.
 *  - "twilio": sends a real SMS via Twilio's API.
 * Any failure degrades gracefully to a logged/mock send rather than throwing,
 * so the monitoring agent never crashes because a notification provider is down.
 */
async function sendNotification({ to, phone, subject, message, orderId }) {
  const mode = process.env.NOTIFICATION_MODE || "mock";

  if (mode === "resend" && process.env.RESEND_API_KEY) {
    try {
      await axios.post(
        "https://api.resend.com/emails",
        {
          from: process.env.RESEND_FROM_EMAIL || "orders@yourdomain.com",
          to: [to],
          subject: subject || `Update on your order #${orderId}`,
          text: message,
        },
        { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` } }
      );
      return { sent: true, channel: "email", provider: "resend" };
    } catch (err) {
      console.error(`[notificationService] Resend failed, logging instead — ${err.message}`);
      return mockSend({ to, message, channel: "email" });
    }
  }

  if (mode === "twilio" && process.env.TWILIO_ACCOUNT_SID && phone) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID;
      const auth = Buffer.from(`${sid}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
      await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        new URLSearchParams({
          To: phone,
          From: process.env.TWILIO_FROM_NUMBER,
          Body: message,
        }),
        { headers: { Authorization: `Basic ${auth}` } }
      );
      return { sent: true, channel: "sms", provider: "twilio" };
    } catch (err) {
      console.error(`[notificationService] Twilio failed, logging instead — ${err.message}`);
      return mockSend({ to: phone, message, channel: "sms" });
    }
  }

  return mockSend({ to, message, channel: "email" });
}

function mockSend({ to, message, channel }) {
  console.log(`[notificationService:MOCK] → ${channel.toUpperCase()} to ${to}: "${message}"`);
  return { sent: true, channel, provider: "mock" };
}

module.exports = { sendNotification };
