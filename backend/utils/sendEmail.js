import nodemailer from "nodemailer";

// Send an HTML email using the configured Mailtrap SMTP account.
const sendEmail = async ({ to, subject, html }) => {
  // Create a Nodemailer transporter with SMTP environment settings.
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_HOST,
    port: process.env.MAILTRAP_PORT,
    auth: {
      user: process.env.MAILTRAP_USER,
      pass: process.env.MAILTRAP_PASS,
    },
  });
  // Deliver the message to the specified recipient.
  await transporter.sendMail({
    from: "hello@musicapp.com",
    to,
    subject,
    html,
  });
};

export default sendEmail;
