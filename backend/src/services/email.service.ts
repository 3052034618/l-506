import * as nodemailer from 'nodemailer';
import { config } from '../config';
import { EmailOptions } from '../types';
import { logger } from '../utils/logger';

class EmailService {
  private transporter: nodemailer.Transporter;
  private isInitialized: boolean = false;

  constructor() {
    this.initialize();
  }

  private initialize(): void {
    try {
      this.transporter = nodemailer.createTransport({
        host: config.mail.host,
        port: config.mail.port,
        secure: config.mail.secure,
        auth: {
          user: config.mail.user,
          pass: config.mail.pass,
        },
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
        rateDelta: 1000,
        rateLimit: 10,
      });

      this.transporter.verify((error, success) => {
        if (error) {
          logger.error('Email service initialization failed', error);
          this.isInitialized = false;
        } else {
          logger.info('✅ Email service initialized successfully');
          this.isInitialized = true;
        }
      });
    } catch (error) {
      logger.error('Failed to initialize email service', error as Error);
      this.isInitialized = false;
    }
  }

  public async sendEmail(options: EmailOptions): Promise<boolean> {
    if (!this.isInitialized) {
      logger.warn('Email service not initialized, skipping email send');
      return false;
    }

    try {
      const mailOptions: nodemailer.SendMailOptions = {
        from: config.mail.from,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
        attachments: options.attachments,
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info('Email sent successfully', {
        to: options.to,
        subject: options.subject,
        messageId: result.messageId,
      });

      return true;
    } catch (error) {
      logger.error('Failed to send email', error as Error, {
        to: options.to,
        subject: options.subject,
      });
      return false;
    }
  }

  public async sendWelcomeEmail(to: string, username: string): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Welcome!</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <p style="font-size: 16px; color: #333;">Hello ${username},</p>
          <p style="font-size: 16px; color: #333;">Thank you for registering with us! Your account has been created successfully.</p>
          <div style="margin-top: 30px; padding: 20px; background: white; border-radius: 8px;">
            <p style="font-size: 14px; color: #666; margin: 0;">If you have any questions, please don't hesitate to contact us.</p>
          </div>
          <p style="font-size: 14px; color: #999; margin-top: 30px;">Best regards,<br>The Team</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: 'Welcome to Our Platform!',
      html,
    });
  }

  public async sendPasswordResetEmail(to: string, resetToken: string): Promise<boolean> {
    const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/reset-password?token=${resetToken}`;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Password Reset</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <p style="font-size: 16px; color: #333;">You requested to reset your password.</p>
          <p style="font-size: 16px; color: #333;">Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="display: inline-block; padding: 12px 30px; background: #f5576c; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Reset Password
            </a>
          </div>
          <p style="font-size: 14px; color: #666;">This link will expire in 1 hour.</p>
          <p style="font-size: 14px; color: #999; margin-top: 30px;">If you didn't request this, please ignore this email.<br>Best regards,<br>The Team</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: 'Password Reset Request',
      html,
    });
  }

  public async sendVerificationEmail(to: string, verificationToken: string): Promise<boolean> {
    const verifyLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/verify-email?token=${verificationToken}`;
    
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Verify Your Email</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9;">
          <p style="font-size: 16px; color: #333;">Thank you for registering!</p>
          <p style="font-size: 16px; color: #333;">Click the button below to verify your email address:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyLink}" style="display: inline-block; padding: 12px 30px; background: #4facfe; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Verify Email
            </a>
          </div>
          <p style="font-size: 14px; color: #999; margin-top: 30px;">Best regards,<br>The Team</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: 'Verify Your Email Address',
      html,
    });
  }

  public async sendOTPEmail(to: string, otp: string, purpose: string = 'verification'): Promise<boolean> {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0;">Your OTP Code</h1>
        </div>
        <div style="padding: 30px; background: #f9f9f9; text-align: center;">
          <p style="font-size: 16px; color: #333;">Your OTP code for ${purpose} is:</p>
          <div style="margin: 30px 0;">
            <span style="display: inline-block; padding: 20px 40px; font-size: 32px; font-weight: bold; letter-spacing: 10px; background: white; border-radius: 8px; color: #333; border: 2px dashed #fa709a;">
              ${otp}
            </span>
          </div>
          <p style="font-size: 14px; color: #666;">This OTP will expire in 5 minutes.</p>
          <p style="font-size: 14px; color: #999; margin-top: 30px;">If you didn't request this, please ignore this email.<br>Best regards,<br>The Team</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to,
      subject: `Your OTP Code for ${purpose}`,
      html,
    });
  }

  public getStatus(): boolean {
    return this.isInitialized;
  }

  public async close(): Promise<void> {
    if (this.transporter) {
      this.transporter.close();
    }
  }
}

export const emailService = new EmailService();

export default EmailService;
