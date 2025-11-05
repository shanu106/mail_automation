import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendEmail(to, subject, body) {
  const mailOptions = {
    from: `"AI Outreach" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text: body,
  };

  await transporter.sendMail(mailOptions);
  console.log(`✅ Email sent to ${to}`);
}