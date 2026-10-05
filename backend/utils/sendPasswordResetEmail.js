const sendPasswordResetEmail = async ({ email, name, token }) => {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFICATION_FROM_EMAIL;
  const appUrl = (process.env.FRONTEND_URL || "http://localhost:5173" ).replace(/\/$/, "");
  if (!apiKey || !from) return false;

  const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;
  const safeName = String(name || "there").replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 100);
  const htmlName = safeName.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  let response;
  try {
    response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Reset your SmartSpace password",
      text: `Hi ${safeName},\n\nUse this one-time link to reset your SmartSpace password. It expires in 30 minutes.\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<p>Hi ${htmlName},</p><p>Use the one-time link below to reset your SmartSpace password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    } ),
    });
  } catch (error) {
    console.error("Password reset email request failed:", error.message);
    return false;
  }
  if (!response.ok) {
    const responseText = await response.text();
    console.error("Password reset email delivery failed:", response.status, responseText.slice(0, 500));
    return false;
  }
  return true;
};

module.exports = sendPasswordResetEmail;