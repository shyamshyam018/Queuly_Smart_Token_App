import nodemailer from "nodemailer";


const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASS, // Use app password
  },
});

export const sendEmail = async ({ to, subject, text }) => {
  if (!to) return;
  try {
    await transporter.sendMail({ from: process.env.GMAIL_USER, to, subject, text });
    console.log("Email sent to", to);
  } catch (err) {
    console.error("Email error:", err);
  }
};

// SMS placeholder (replace with Twilio for real SMS)
export const sendSMS = async ({ to, message }) => {
  if (!to) return;
  console.log(`SMS to ${to}: ${message}`);
};
