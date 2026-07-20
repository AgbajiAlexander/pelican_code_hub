const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendMail({ to, subject, html }) {
  try {
    await transporter.sendMail({ from: process.env.SMTP_FROM || 'hello@pelicankidscode.com', to, subject, html });
    return true;
  } catch (error) {
    console.error('Mail send failed', error.message);
    return false;
  }
}

module.exports = { sendMail };
