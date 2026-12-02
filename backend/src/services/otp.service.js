
import { sendEmail } from "../config/mailer.js";
import {
  generateOtp,
  hashOtp,
} from "../utils/generateOtp.js";

const OTP_EXPIRY_MINUTES = 5;

export const createRegistrationOtp = () => {
  const otp = generateOtp();

  const otpHash = hashOtp(otp);

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  );

  return {
    otp,
    otpHash,
    expiresAt,
  };
};

export const sendRegistrationOtp = async ({ email, otp, firstName }) => {
  const html = `
    <!DOCTYPE html>
    <html>
      <body style="margin:0;padding:20px;background:#f8fafc;font-family:Arial,sans-serif;">
        <div style="max-width:500px;margin:auto;background:#ffffff;padding:30px;border-radius:12px;">
          <h2 style="color:#1e293b;">Email Verification</h2>

          <p style="color:#475569;">
            Hello ${escapeHtml(firstName)},
          </p>

          <p style="color:#475569;">
            Use the following OTP to verify your email address.
          </p>

          <div style="padding:20px;text-align:center;background:#eff6ff;border-radius:8px;">
            <h1 style="letter-spacing:10px;color:#2563eb;margin:0;">
              ${otp}
            </h1>
          </div>

          <p style="color:#64748b;">
            This OTP will expire in ${OTP_EXPIRY_MINUTES} minutes.
          </p>

          <p style="color:#64748b;">
            If you did not request this verification, please ignore this email.
          </p>
        </div>
      </body>
    </html>
  `;

  await sendEmail({
    to: email,
    subject: "Verify Your Email Address",
    html,
  });
};

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}
