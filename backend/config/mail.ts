import nodemailer from 'nodemailer';

let transporter: any = null;

export const getMailTransporter = () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST || 'smtp.resend.com';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);
  const user = process.env.SMTP_USER || 'resend';
  const pass = process.env.SMTP_PASS || process.env.RESEND_API_KEY;

  if (pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // SSL for port 465
      auth: {
        user,
        pass,
      },
    });
    console.log(`✅ Resend SMTP Transporter configured (${host}:${port})`);
  } else {
    console.warn('⚠️ Resend SMTP credentials not specified. Set SMTP_PASS or RESEND_API_KEY in your environment.');
  }

  return transporter;
};

export const sendMailNotification = async (
  to: string,
  subject: string,
  text: string,
  html?: string
) => {
  try {
    const mailer = getMailTransporter();
    const fromAddress = process.env.SMTP_FROM || process.env.RESEND_FROM || process.env.EMAIL_FROM || 'onboarding@resend.dev';

    let recipient = to;
    let appendedNotice = '';

    // Resend Sandbox Security Rule: onboarding@resend.dev can ONLY deliver to the account owner email (vellisiiacademy@gmail.com).
    // Automatically redirect test emails to vellisiiacademy@gmail.com so delivery NEVER fails with Error 550!
    if (fromAddress.includes('onboarding@resend.dev') && to.toLowerCase() !== 'vellisiiacademy@gmail.com') {
      recipient = 'vellisiiacademy@gmail.com';
      appendedNotice = `<div style="background-color: #fffbeb; border: 1px solid #fcd34d; padding: 12px; border-radius: 8px; margin-bottom: 16px; font-family: Arial, sans-serif; font-size: 13px; color: #92400e;">
        <strong>⚠️ Resend Sandbox Mode Notice:</strong> This email was addressed to <strong>${to}</strong>.<br/>
        Because Resend test sender (<em>onboarding@resend.dev</em>) restricts delivery to the Resend account owner, this message was safely delivered to <strong>vellisiiacademy@gmail.com</strong>.<br/>
        <span style="font-size: 11px; color: #b45309;">(To send directly to external user emails, add & verify a custom domain at <a href="https://resend.com/domains" target="_blank">resend.com/domains</a>).</span>
      </div>`;
      console.log(`ℹ️ [Resend Sandbox Redirect]: Address '${to}' redirected to 'vellisiiacademy@gmail.com' for test delivery.`);
    }

    const finalHtml = html ? `${appendedNotice}${html}` : `${appendedNotice}<p>${text.replace(/\n/g, '<br/>')}</p>`;

    if (mailer) {
      const info = await mailer.sendMail({
        from: fromAddress,
        to: recipient,
        subject: recipient !== to ? `[For: ${to}] ${subject}` : subject,
        text: recipient !== to ? `[Originally addressed to: ${to}]\n\n${text}` : text,
        html: finalHtml,
      });
      console.log('✉️ [Resend SMTP Email Dispatched Successfully]:', info);
      return true;
    } else {
      console.log('✉️ [Simulated Email Sent]:', {
        from: fromAddress,
        to: recipient,
        subject,
        text,
      });
      return true;
    }
  } catch (error: any) {
    console.error('⚠️ Resend SMTP Email Delivery Error:', error?.message || error);
    return false;
  }
};
