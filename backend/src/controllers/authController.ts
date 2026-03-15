import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { z } from "zod";
import { config } from "../config";
import {
  findUserByEmail,
  createPendingUser,
  approveUser,
  getAllUsers,
  rejectUser,
  getAllAdminUsers,
  getUserById,
} from "../repositories/usersRepo";
import { signToken } from "../utils/jwt";
import { sendEmail as sendEmailService } from "../utils/emailService";
import { sendEmail } from "../utils/otpService";

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
  business_name: z.string().min(1),
  location: z.string().min(1),
  phone_number: z.string().min(7),
});

export async function register(req: Request, res: Response) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      const errorMessages = Object.entries(errors)
        .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
        .join("; ");
      return res
        .status(400)
        .json({ error: errorMessages || "Invalid registration data" });
    }
    const { name, email, password, business_name, location, phone_number } =
      parsed.data;
    const existing = await findUserByEmail(email);
    if (existing)
      return res.status(409).json({ error: "Email already registered" });
    // Temporary dev toggle: allow storing plain text passwords when DISABLE_PASSWORD_HASH=true
    const encrypted_password =
      process.env.DISABLE_PASSWORD_HASH === "true"
        ? password
        : await bcrypt.hash(password, 10);
    const userId = await createPendingUser({
      name,
      email,
      encrypted_password,
      business_name,
      location,
      phone_number,
    });
    
    // Send email notification to all admins
    try {
      const admins = await getAllAdminUsers();
      console.log(`[register] Found ${admins.length} admin(s) to notify`);
      const websiteUrl = config.urls.client;
      
      if (admins.length === 0) {
        console.warn("[register] No admin users found to send notification email");
      }
      
      for (const admin of admins) {
        console.log(`[register] Sending registration notification email to admin: ${admin.email}`);
        try {
          await sendEmailService({
            to: admin.email,
            subject: "New User Registration Request",
            html: `
              <h2>New User Registration Request</h2>
              <p>A new user has requested registration:</p>
              <ul>
                <li><strong>Name:</strong> ${name}</li>
                <li><strong>Email:</strong> ${email}</li>
                <li><strong>Business Name:</strong> ${business_name}</li>
                <li><strong>Location:</strong> ${location}</li>
                <li><strong>Phone:</strong> ${phone_number}</li>
              </ul>
              <p>Please review and approve/reject this registration request in the admin panel.</p>
              <p><a href="${websiteUrl}">Access Admin Panel</a></p>
            `,
            text: `
New User Registration Request

A new user has requested registration:
- Name: ${name}
- Email: ${email}
- Business Name: ${business_name}
- Location: ${location}
- Phone: ${phone_number}

Please review and approve/reject this registration request in the admin panel.
Access Admin Panel: ${websiteUrl}
            `,
          });
          console.log(`[register] Successfully sent email to admin: ${admin.email}`);
        } catch (emailError) {
          console.error(`[register] Failed to send email to admin ${admin.email}:`, emailError);
        }
      }
    } catch (error) {
      console.error("[register] Failed to send admin notification email:", error);
      // Don't fail registration if email fails
    }
    
    return res
      .status(201)
      .json({ message: "Registration submitted for approval" });
  } catch (error) {
    console.error("[register] Error:", error);
    return res.status(500).json({
      error: "Failed to create account. Please try again later.",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function login(req: Request, res: Response) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      const errorMessages = Object.entries(errors)
        .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
        .join("; ");
      return res
        .status(400)
        .json({ error: errorMessages || "Invalid login data" });
    }
    const { email, password } = parsed.data;
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });
    if (user.status === "rejected")
      return res
        .status(403)
        .json({ error: "Your user creation request rejected" });
    if (user.status !== "approved")
      return res.status(403).json({ error: "Account pending approval" });
    const ok =
      process.env.DISABLE_PASSWORD_HASH === "true"
        ? password === user.encrypted_password
        : await bcrypt.compare(password, user.encrypted_password);
    if (!ok) return res.status(401).json({ error: "Wrong password entered" });
    const token = signToken({
      email: user.email,
      role: user.role,
      userId: user.user_id,
    });
    res.cookie(config.cookie.name, token, {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: config.cookie.sameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    // Return token in response for Postman/testing purposes
    return res.json({ 
      message: "Logged in",
      token: token, // Include token in response for API testing
      user: {
        email: user.email,
        role: user.role,
        userId: user.user_id
      }
    });
  } catch (error) {
    console.error("[login] Error:", error);
    return res.status(500).json({
      error: "Internal server error",
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie(config.cookie.name);
  return res.json({ message: "Logged out" });
}

export async function me(req: Request, res: Response) {
  const user = (req as any).user;
  if (!user) return res.status(401).json({ error: "Not authenticated" });
  return res.json(user);
}

export async function approve(req: Request, res: Response) {
  const idParam = req.params.id;
  const userId = Number(idParam);
  if (!Number.isFinite(userId))
    return res.status(400).json({ error: "Invalid user id" });
  
  const user = await getUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  
  await approveUser(userId);
  
  // Send email notification to customer
  try {
    const websiteUrl = config.urls.client;
    await sendEmailService({
      to: user.email,
      subject: "Registration Approved - Welcome!",
      html: `
        <h2>Registration Approved</h2>
        <p>Dear ${user.name},</p>
        <p>Your registration request has been approved by the administrator.</p>
        <p>You can now log in to your account and start using our services.</p>
        <p><strong>Website:</strong> <a href="${websiteUrl}">${websiteUrl}</a></p>
        <p>Thank you for joining us!</p>
        <p>Best regards,<br>Distribution Channel Team</p>
      `,
      text: `
Registration Approved

Dear ${user.name},

Your registration request has been approved by the administrator.

You can now log in to your account and start using our services.

Website: ${websiteUrl}

Thank you for joining us!

Best regards,
Distribution Channel Team
      `,
    });
  } catch (error) {
    console.error("[approve] Failed to send approval email:", error);
    // Don't fail approval if email fails
  }
  
  return res.json({ message: "User approved" });
}

export async function reject(req: Request, res: Response) {
  const idParam = req.params.id;
  const userId = Number(idParam);
  if (!Number.isFinite(userId))
    return res.status(400).json({ error: "Invalid user id" });
  
  const user = await getUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  
  await rejectUser(userId);
  
  // Send email notification to customer
  try {
    const websiteUrl = config.urls.client;
    await sendEmailService({
      to: user.email,
      subject: "Registration Request Status",
      html: `
        <h2>Registration Request Status</h2>
        <p>Dear ${user.name},</p>
        <p>We regret to inform you that your registration request has been rejected.</p>
        <p>If you believe this was an error or would like to request approval, please contact the administrator.</p>
        <p><strong>Please ask the admin to approve your user account.</strong></p>
        <p><strong>Website:</strong> <a href="${websiteUrl}">${websiteUrl}</a></p>
        <p>If you have any questions, please reach out to our support team.</p>
        <p>Best regards,<br>Distribution Channel Team</p>
      `,
      text: `
Registration Request Status

Dear ${user.name},

We regret to inform you that your registration request has been rejected.

If you believe this was an error or would like to request approval, please contact the administrator.

Please ask the admin to approve your user account.

Website: ${websiteUrl}

If you have any questions, please reach out to our support team.

Best regards,
Distribution Channel Team
      `,
    });
  } catch (error) {
    console.error("[reject] Failed to send rejection email:", error);
    // Don't fail rejection if email fails
  }
  
  return res.json({ message: "User rejected" });
}

export async function getAllUsersController(req: Request, res: Response) {
  const users = await getAllUsers();
  return res.json(users);
}

// Password Reset Schemas
const requestPasswordResetSchema = z.object({
  email: z.string().email(),
});

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  new_password: z.string().min(8),
});

// In-memory OTP storage (in production, use Redis or database)
const otpStore = new Map<
  string,
  { otp: string; expiresAt: number; verified: boolean }
>();

// Generate 6-digit OTP
function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function requestPasswordReset(req: Request, res: Response) {
  const parsed = requestPasswordResetSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid email address" });
  }

  const { email } = parsed.data;
  const user = await findUserByEmail(email);
  if (!user) return res.status(404).json({ error: "User not found" });

  const otp = generateOTP();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

  otpStore.set(email, { otp, expiresAt, verified: false });

  // Send OTP via email
  try {
    await sendEmail(email, otp);
  } catch (error) {
    console.error("Failed to send OTP via email:", error);
    // Fallback: log OTP to console for development
    console.log(`[FALLBACK] OTP for ${email}: ${otp}`);
  }

  return res.json({ message: "OTP sent to your email address" });
}

export async function verifyOTP(req: Request, res: Response) {
  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res.status(400).json({ error: errorMessages || "Invalid OTP data" });
  }

  const { email, otp } = parsed.data;
  const stored = otpStore.get(email);

  if (!stored)
    return res.status(404).json({ error: "OTP not found or expired" });
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }
  if (stored.otp !== otp) return res.status(400).json({ error: "Invalid OTP" });

  stored.verified = true;
  otpStore.set(email, stored);

  return res.json({ message: "OTP verified successfully" });
}

export async function resetPassword(req: Request, res: Response) {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    const errorMessages = Object.entries(errors)
      .map(([field, messages]) => `${field}: ${messages?.join(", ")}`)
      .join("; ");
    return res
      .status(400)
      .json({ error: errorMessages || "Invalid password reset data" });
  }

  const { email, otp, new_password } = parsed.data;
  const stored = otpStore.get(email);

  if (!stored)
    return res.status(404).json({ error: "OTP not found or expired" });
  if (Date.now() > stored.expiresAt) {
    otpStore.delete(email);
    return res.status(400).json({ error: "OTP expired" });
  }
  if (!stored.verified)
    return res.status(400).json({ error: "OTP not verified" });

  const user = await findUserByEmail(email);
  if (!user) return res.status(404).json({ error: "User not found" });

  // Update password
  const encrypted_password =
    process.env.DISABLE_PASSWORD_HASH === "true"
      ? new_password
      : await bcrypt.hash(new_password, 10);

  const db = (await import("../db")).getDbConnection();
  await db("users").where({ email }).update({ encrypted_password });

  // Clean up OTP
  otpStore.delete(email);

  return res.json({ message: "Password reset successfully" });
}
