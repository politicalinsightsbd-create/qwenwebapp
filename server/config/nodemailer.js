import nodemailer from 'nodemailer';
import handlebars from 'handlebars';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create transporter
const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // Verify connection
  transporter.verify((error, success) => {
    if (error) {
      logger.error(`Email transporter verification failed: ${error.message}`);
    } else {
      logger.info('Email transporter ready');
    }
  });

  return transporter;
};

const transporter = createTransporter();

// Load email template
const loadTemplate = async (templateName) => {
  try {
    const templatePath = path.join(__dirname, '../emails', `${templateName}.html`);
    const templateContent = await fs.readFile(templatePath, 'utf-8');
    return handlebars.compile(templateContent);
  } catch (error) {
    logger.error(`Failed to load email template ${templateName}: ${error.message}`);
    throw new Error(`Email template not found: ${templateName}`);
  }
};

// Send email
export const sendEmail = async ({ to, subject, template, data = {} }) => {
  try {
    const templateFn = await loadTemplate(template);
    const html = templateFn({
      ...data,
      appName: process.env.APP_NAME || 'Social Platform',
      clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
      year: new Date().getFullYear(),
    });

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'Social Platform <noreply@socialplatform.com>',
      to,
      subject,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to}: ${info.messageId}`);

    return { success: true, messageId: info.messageId };
  } catch (error) {
    logger.error(`Failed to send email to ${to}: ${error.message}`);
    throw new Error('Failed to send email');
  }
};

// Email templates available
export const emailTemplates = {
  WELCOME: 'welcome',
  EMAIL_VERIFICATION: 'email-verification',
  PASSWORD_RESET: 'password-reset',
  NEW_FOLLOWER: 'new-follower',
  CONNECTION_REQUEST: 'connection-request',
  WEEKLY_DIGEST: 'weekly-digest',
  GROUP_INVITATION: 'group-invitation',
  BIRTHDAY_REMINDER: 'birthday-reminder',
  NOTIFICATION: 'notification',
};

// Batch send emails (for digests)
export const batchSendEmails = async (emails) => {
  try {
    const results = await Promise.allSettled(
      emails.map((email) => sendEmail(email))
    );

    const successful = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    logger.info(`Batch email sent: ${successful} successful, ${failed} failed`);

    return { successful, failed, results };
  } catch (error) {
    logger.error(`Batch email sending failed: ${error.message}`);
    throw error;
  }
};

export default { sendEmail, batchSendEmails, emailTemplates };
