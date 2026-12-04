const logger = require('../config/logger');

let transporter = null;
let cachedConfigKey = null;

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    logger.warn('SMTP configuration is incomplete; email service is disabled.');
    return null;
  }

  const currentKey = `${SMTP_HOST}:${SMTP_PORT}:${SMTP_USER}:${SMTP_PASS}`;
  if (transporter && cachedConfigKey === currentKey) return transporter;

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
    pool: false,
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    tls: {
      rejectUnauthorized: false,
    },
  });
  cachedConfigKey = currentKey;

  return transporter;
}

function stripHtmlToText(html) {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*[\/]?>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&copy;/g, '©')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function sendEmail({ to, subject, html, text }) {
  if (process.env.NODE_ENV === 'test') {
    logger.info(`[Test Mode] Simulated email "${subject}" to ${to}`);
    return { testMode: true, messageId: 'test-simulated-id' };
  }

  const client = getTransporter();
  if (!client) {
    logger.warn(`Email skipped (SMTP disabled): "${subject}" -> ${to}`);
    return { skipped: true };
  }

  try {
    // Determine the verified sender email.
    // If using Brevo, SMTP_USER is a login identifier (@smtp-brevo.com) and cannot be used as the sender.
    // If using Gmail SMTP or another provider, SMTP_USER is the actual email.
    let senderEmail = process.env.EMAIL_FROM;
    if (!senderEmail || senderEmail.includes('@smtp-brevo.com') || senderEmail.includes('no-reply@prashikshan.app')) {
      if (process.env.SMTP_USER && process.env.SMTP_USER.includes('@') && !process.env.SMTP_USER.includes('@smtp-brevo.com')) {
        senderEmail = process.env.SMTP_USER;
      } else {
        senderEmail = 'amityadav80050@gmail.com';
      }
    }
    const fromAddress = senderEmail.includes('<') ? senderEmail : `Prashikshan Platform <${senderEmail}>`;
    const cleanReplyTo = senderEmail.includes('<') ? (senderEmail.match(/<([^>]+)>/)?.[1] || senderEmail) : senderEmail;

    const finalText = (text && text !== subject) ? text : stripHtmlToText(html);

    const info = await client.sendMail({
      from: fromAddress,
      to,
      replyTo: cleanReplyTo,
      subject,
      html,
      text: finalText,
      headers: {
        'X-Mailer': 'Prashikshan Platform Mailer',
        'X-Priority': '1',
      },
    });
    logger.info(`[EMAIL DELIVERED] To: ${to} | From: ${fromAddress} | Message ID: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    return { error: error.message };
  }
}

function baseLayout(title, content) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b; margin: 0; padding: 24px; }
      .container { max-width: 560px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
      .header { background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
      .header p { margin: 6px 0 0 0; font-size: 13px; opacity: 0.9; }
      .content { padding: 32px 28px; line-height: 1.6; }
      .otp-box { background: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
      .otp-code { font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #4338ca; font-family: monospace; }
      .credentials-box { background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 18px 20px; margin: 20px 0; }
      .cred-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #dbeafe; font-size: 14px; }
      .cred-row:last-child { border-bottom: none; }
      .cred-label { font-weight: 600; color: #1e40af; }
      .cred-value { font-family: monospace; font-weight: 700; color: #0f172a; word-break: break-all; }
      .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
      .badge { display: inline-block; background-color: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      .note { font-size: 12px; color: #64748b; margin-top: 16px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <span class="badge">Prashikshan</span>
        <h1>${title}</h1>
        <p>Academia-Industry Interface Platform</p>
      </div>
      <div class="content">
        ${content}
      </div>
      <div class="footer">
        <p>&copy; ${new Date().getFullYear()} Prashikshan Platform. All rights reserved.</p>
        <p>If you did not request this email, please contact our security team.</p>
      </div>
    </div>
  </body>
  </html>
  `;
}

function registrationOtpEmailTemplate(name, otp) {
  const content = `
    <p>Hello <strong>${name || 'Scholar'}</strong>,</p>
    <p>Thank you for signing up for <strong>Prashikshan</strong>. To complete your registration and verify your email address, please use the 6-digit verification code below:</p>
    
    <div class="otp-box">
      <div style="font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; margin-bottom: 8px;">Verification Code</div>
      <div class="otp-code">${otp}</div>
    </div>

    <p style="font-size: 14px; color: #334155;">This verification code will expire in <strong>15 minutes</strong>. Never share this code with anyone.</p>
    <p class="note">Once verified, you will have immediate access to internships, mentorships, hackathons, and real-time industry projects.</p>
  `;
  return baseLayout('Verify Your Email Address', content);
}

function googleWelcomeCredentialsEmailTemplate(name, email, password, otp) {
  const content = `
    <p>Hello <strong>${name || 'Scholar'}</strong>,</p>
    <p>Welcome to <strong>Prashikshan</strong>! Your account has been registered via <strong>Google Sign-In</strong>.</p>
    <p>You can sign in anytime using <strong>Google Sign-In</strong>, or directly using your registered email and temporary password generated below:</p>

    <div class="credentials-box">
      <div class="cred-row">
        <span class="cred-label">Registered Email:</span>
        <span class="cred-value">${email}</span>
      </div>
      <div class="cred-row">
        <span class="cred-label">Account Password:</span>
        <span class="cred-value">${password}</span>
      </div>
      ${otp ? `
      <div class="cred-row">
        <span class="cred-label">Verification OTP:</span>
        <span class="cred-value">${otp}</span>
      </div>
      ` : ''}
    </div>

    ${otp ? `
    <div class="otp-box">
      <div style="font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 600; margin-bottom: 8px;">Verification OTP</div>
      <div class="otp-code">${otp}</div>
    </div>
    ` : ''}

    <div style="background-color: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 12px 16px; margin: 20px 0; font-size: 13px; color: #92400e;">
      <strong>Security Recommendation:</strong> For your protection, you can change this password at any time after logging in. Navigate to <strong>Settings &rarr; Security & Password</strong> to set your custom password.
    </div>

    <p>We're thrilled to have you as part of India's academia-industry ecosystem!</p>
  `;
  return baseLayout('Your Prashikshan Account Credentials', content);
}

function passwordChangedEmailTemplate(name) {
  const content = `
    <p>Hello <strong>${name || 'User'}</strong>,</p>
    <p>The password for your Prashikshan account was successfully updated.</p>
    <p style="font-size: 13px; color: #475569;">If you made this change, no further action is required.</p>
    <div style="background-color: #fee2e2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px 16px; margin: 20px 0; font-size: 13px; color: #991b1b;">
      <strong>Did not request this change?</strong> Please contact support immediately or use the Forgot Password link to secure your account.
    </div>
  `;
  return baseLayout('Your Password Was Changed', content);
}

function verificationEmailTemplate(name, link) {
  const hours = process.env.EMAIL_VERIFICATION_EXPIRY_HOURS || 24;
  const content = `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Welcome to Prashikshan! Please verify your email address to activate your account:</p>
    <p style="text-align: center; margin: 24px 0;">
      <a href="${link}" style="background-color: #4f46e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Verify My Email</a>
    </p>
    <p class="note">This link expires in ${hours} hour(s).</p>
  `;
  return baseLayout('Verify Your Account', content);
}

function resetPasswordEmailTemplate(name, link) {
  const minutes = process.env.PASSWORD_RESET_EXPIRY_MINUTES || 30;
  const content = `
    <p>Hi <strong>${name}</strong>,</p>
    <p>We received a request to reset your Prashikshan password.</p>
    <p style="text-align: center; margin: 24px 0;">
      <a href="${link}" style="background-color: #4f46e5; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">Reset Password</a>
    </p>
    <p class="note">This link expires in ${minutes} minute(s). If you didn't request this, ignore this email.</p>
  `;
  return baseLayout('Reset Your Password', content);
}

function otpEmailTemplate(name, otp) {
  const minutes = process.env.OTP_EXPIRY_MINUTES || 10;
  const content = `
    <p>Hi <strong>${name}</strong>,</p>
    <p>Your Prashikshan login code is:</p>
    <div class="otp-box">
      <div class="otp-code">${otp}</div>
    </div>
    <p class="note">This code expires in ${minutes} minute(s). Never share this code with anyone.</p>
  `;
  return baseLayout('Your Login Code', content);
}

module.exports = {
  sendEmail,
  registrationOtpEmailTemplate,
  googleWelcomeCredentialsEmailTemplate,
  passwordChangedEmailTemplate,
  verificationEmailTemplate,
  resetPasswordEmailTemplate,
  otpEmailTemplate,
};