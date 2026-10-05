const Notification = require("../models/Notification");
const User = require("../models/User");

const sendEmail = async (user, title, message) => {
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFICATION_FROM_EMAIL || !user?.email) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.NOTIFICATION_FROM_EMAIL, to: [user.email], subject: title, text: message }),
    });
  } catch (error) { console.error("Email notification error:", error.message); }
};

const sendSms = async (user, message) => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM_NUMBER || !user?.phone) return;
  try {
    const credentials = Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString("base64");
    const params = new URLSearchParams({ To: user.phone, From: process.env.TWILIO_FROM_NUMBER, Body: message });
    await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`, { method: "POST", headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/x-www-form-urlencoded" }, body: params });
  } catch (error) { console.error("SMS notification error:", error.message); }
};

const createNotification = async ({ recipient, type, title, message, link = "" }) => {
  if (!recipient) return null;
  try {
    const notification = await Notification.create({ recipient, type, title, message, link });
    const user = await User.findById(recipient).select("email phone");
    await Promise.all([sendEmail(user, title, message), sendSms(user, message)]);
    return notification;
  } catch (error) {
    console.error("Create notification error:", error.message);
    return null;
  }
};

module.exports = createNotification;
