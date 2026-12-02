
import { readFileSync } from "node:fs";
import nodemailer from "nodemailer";
import tls from "node:tls";

const port = Number(process.env.SMTP_PORT || 587);
const caPath = process.env.SMTP_CA_CERT_PATH;
const tlsOptions = caPath
  ? {
      ca: [...tls.rootCertificates, readFileSync(caPath)],
    }
  : undefined;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port,
  secure:
    process.env.SMTP_SECURE === undefined
      ? port === 465
      : process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  ...(tlsOptions ? { tls: tlsOptions } : {}),
});


export const verifyMailerConnection = async () => {
  try {
    await transporter.verify();
    console.log("SMTP connection successful");
    return true;
  } catch (error) {
    console.error("SMTP Connection Error:", {
      code: error.code,
      command: error.command,
      response: error.response,
      message: error.message,
    });

    return false;
  }
};

export const sendEmail = async ({ to, subject, html }) => {
  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });

    console.log("Email sent successfully:", result.messageId);

    return result;
  } catch (error) {
    console.error("Email Sending Error:", {
      code: error.code,
      command: error.command,
      response: error.response,
      message: error.message,
    });

    throw error;
  }
};

export default transporter;
