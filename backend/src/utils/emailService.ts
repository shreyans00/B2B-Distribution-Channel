import nodemailer from 'nodemailer';

type MailOptions = {
  to: string;
  subject: string;
  text?: string;
  html?: string;
};

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (cachedTransporter) return cachedTransporter;
  
  // Use same defaults as otpService.ts for consistency
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER || process.env.SMTP_FROM_EMAIL || 'shreyansraj3@gmail.com';
  const pass = process.env.SMTP_PASS || process.env.SMTP_FROM_PASSWORD || 'lmnmluhnrlapcrap';

  console.log('[EMAIL SERVICE] SMTP configured. Using:', { host, port, user: user.substring(0, 5) + '***' });
  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: { user, pass },
  });
  return cachedTransporter;
}

export async function sendEmail(options: MailOptions): Promise<void> {
  const transporter = getTransporter();
  const from = process.env.MAIL_FROM || process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || 'shreyansraj3@gmail.com';
  
  try {
    const info = await transporter.sendMail({ 
      from: `"B2B Distribution Portal" <${from}>`,
      ...options 
    });
    console.log(`[EMAIL SERVICE] Email sent successfully to ${options.to}. Message ID: ${info.messageId}`);
  } catch (error) {
    console.error('[EMAIL SERVICE] Failed to send email:', error);
    // Log more details for debugging
    if (error instanceof Error) {
      console.error('[EMAIL SERVICE] Error details:', error.message);
      console.error('[EMAIL SERVICE] Stack:', error.stack);
    }
    throw error;
  }
}


