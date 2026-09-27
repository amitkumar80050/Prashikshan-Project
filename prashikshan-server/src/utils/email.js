const logger = require('../config/logger');

let transporter = null;
let attemptedInit = false;

function getTransporter() {
  if (attemptedInit) return transporter;
  attemptedInit = true;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    logger.warn('SMTP configuration is incomplete; email service is disabled.');
    return null;
  }

  let nodemailer;
  try {
    // eslint-disable-next-line global-require
    nodemailer = require('nodemailer');
  } catch (err) {
    logger.warn('nodemailer is not installed; email service is disabled. Run "npm install nodemailer".');
    return null;
  }

  const port = parseInt(SMTP_PORT, 10) || 587;
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });

  return transporter;
}

async function sendEmail({ to, subject, html }) {
  const client = getTransporter();

  if (!client) {
    logger.warn(`Email skipped (SMTP disabled): "${subject}" -> ${to}`);
    return { skipped: true };
  }

  try {
    return await client.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@prashikshan.com',
      to,
      subject,
      html,
    });
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    throw error;
  }
}

function verificationEmailTemplate(name, link) {
  const hours = process.env.EMAIL_VERIFICATION_EXPIRY_HOURS || 24;
  return `
    <p>Hi ${name},</p>
    <p>Welcome to Prashikshan! Please verify your email address to activate your account:</p>
    <p><a href="${link}">Verify my email</a></p>
    <p>This link expires in ${hours} hour(s).</p>
  `;
}

function resetPasswordEmailTemplate(name, link) {
  const minutes = process.env.PASSWORD_RESET_EXPIRY_MINUTES || 30;
  return `
    <p>Hi ${name},</p>
    <p>We received a request to reset your Prashikshan password.</p>
    <p><a href="${link}">Reset my password</a></p>
    <p>This link expires in ${minutes} minute(s). If you didn't request this, ignore this email.</p>
  `;
}

function otpEmailTemplate(name, otp) {
  const minutes = process.env.OTP_EXPIRY_MINUTES || 10;
  return `
    <p>Hi ${name},</p>
    <p>Your Prashikshan login code is:</p>
    <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
    <p>This code expires in ${minutes} minute(s). Never share this code with anyone.</p>
  `;
}

module.exports = {
  sendEmail,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
  otpEmailTemplate,
};