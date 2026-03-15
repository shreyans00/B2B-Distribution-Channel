import nodemailer from 'nodemailer';

// Nodemailer Configuration
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_FROM_EMAIL || 'shreyansraj3@gmail.com',
    pass: process.env.SMTP_FROM_PASSWORD || 'lmnmluhnrlapcrap',
  },
});

export async function sendEmail(email: string, otp: string) {
  try {
    const info = await emailTransporter.sendMail({
      from: `"B2B Distribution Portal" <${process.env.SMTP_FROM_EMAIL || 'shreyansraj3@gmail.com'}>`,
      to: email,
      subject: 'Password Reset OTP',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hello,</p>
          <p>You have requested to reset your password. Use the OTP below to complete your password reset:</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px;">
            <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p style="color: #666;">This code will expire in 10 minutes. Do not share this code with anyone.</p>
          <p style="color: #666; font-size: 12px;">If you did not request a password reset, please ignore this email.</p>
        </div>
      `,
      text: `Your OTP for password reset is: ${otp}. This code will expire in 10 minutes. Do not share this code with anyone.`,
    });
    console.log(`Email sent to ${email}:`, info.messageId);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
}
