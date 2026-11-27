import nodemailer from 'nodemailer';

let transporter: any = null;

export const getMailTransporter = () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER || process.env.GMAIL_USER || 'vellisiiacademy@gmail.com';
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.RESEND_API_KEY;

  if (pass) {
    const isGmail =
      process.env.SMTP_SERVICE === 'gmail' ||
      host.toLowerCase().includes('gmail') ||
      (user && user.toLowerCase().endsWith('@gmail.com'));

    // Strip spaces if user pasted a 16-character Google App Password with spaces (e.g. "abcd efgh ijkl mnop")
    const cleanedPass = pass.replace(/\s+/g, '');

    if (isGmail) {
      transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user,
          pass: cleanedPass,
        },
      });
      console.log(`✅ Google SMTP Transporter configured (${user})`);
    } else {
      transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // SSL for port 465
        auth: {
          user,
          pass: cleanedPass,
        },
      });
      console.log(`✅ SMTP Transporter configured (${host}:${port})`);
    }
  } else {
    console.warn('⚠️ SMTP credentials not specified. Set SMTP_USER and SMTP_PASS (or GMAIL_APP_PASSWORD) in .env.');
  }

  return transporter;
};

export interface EmailAttachment {
  filename: string;
  content?: any;
  path?: string;
  encoding?: string;
  contentType?: string;
}

export const sendMailNotification = async (
  to: string,
  subject: string,
  text: string,
  html?: string,
  attachments?: EmailAttachment[]
) => {
  try {
    const mailer = getMailTransporter();
    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || 'vellisiiacademy@gmail.com';
    const defaultFrom = `"Vellisii Academy & Revive Salon" <${smtpUser}>`;
    const rawFrom = process.env.SMTP_FROM || process.env.EMAIL_FROM || defaultFrom;
    const fromAddress = rawFrom.replace(/\\"/g, '"');

    let recipient = to;
    let appendedNotice = '';

    // If using Resend sandbox test sender, redirect to account owner to prevent Error 550
    if (fromAddress.includes('onboarding@resend.dev') && to.toLowerCase() !== 'vellisiiacademy@gmail.com') {
      recipient = 'vellisiiacademy@gmail.com';
      appendedNotice = `<div style="background-color: #fffbeb; border: 1px solid #fcd34d; padding: 12px; border-radius: 8px; margin-bottom: 16px; font-family: Arial, sans-serif; font-size: 13px; color: #92400e;">
        <strong>⚠️ Resend Sandbox Mode Notice:</strong> This email was addressed to <strong>${to}</strong>.<br/>
        Because Resend test sender (<em>onboarding@resend.dev</em>) restricts delivery to the Resend account owner, this message was safely delivered to <strong>vellisiiacademy@gmail.com</strong>.<br/>
      </div>`;
      console.log(`ℹ️ [Resend Sandbox Redirect]: Address '${to}' redirected to 'vellisiiacademy@gmail.com' for test delivery.`);
    }

    const finalHtml = html ? `${appendedNotice}${html}` : `${appendedNotice}<p>${text.replace(/\n/g, '<br/>')}</p>`;

    if (mailer) {
      const mailOptions: any = {
        from: fromAddress,
        to: recipient,
        subject: recipient !== to ? `[For: ${to}] ${subject}` : subject,
        text: recipient !== to ? `[Originally addressed to: ${to}]\n\n${text}` : text,
        html: finalHtml,
      };
      if (attachments && attachments.length > 0) {
        mailOptions.attachments = attachments;
      }
      const info = await mailer.sendMail(mailOptions);
      console.log('✉️ [SMTP Email Dispatched Successfully]:', info);
      return true;
    } else {
      console.log('✉️ [Simulated Email Sent]:', {
        from: fromAddress,
        to: recipient,
        subject,
        text,
        attachmentsCount: attachments?.length || 0,
      });
      return true;
    }
  } catch (error: any) {
    console.error('⚠️ SMTP Email Delivery Error:', error?.message || error);
    return false;
  }
};
