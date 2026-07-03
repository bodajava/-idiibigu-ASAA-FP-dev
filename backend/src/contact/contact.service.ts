import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ContactDto } from './dto/contact.dto';

export interface MailResult {
  success: boolean;
  method: 'smtp' | 'local';
  message: string;
  whatsappUrl?: string;
}

const SUPPORT_EMAIL = process.env.SUPPORT_EMAIL_TO || 'support@idiibi.com';
const WHATSAPP_NUMBER = process.env.SUPPORT_WHATSAPP || '201018719010';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(private readonly prisma: PrismaService) {}

  async sendContactMessage(dto: ContactDto): Promise<MailResult> {
    const whatsappUrl = this.buildWhatsAppUrl(dto);
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;

    if (smtpHost && smtpPort) {
      try {
        const result = await this.sendViaSmtp(dto);
        return { ...result, whatsappUrl };
      } catch (error) {
        this.logger.error(
          `SMTP send failed: ${error instanceof Error ? error.message : 'unknown'}`,
        );
        const result = await this.saveLocally(
          dto,
          `SMTP failed: ${error instanceof Error ? error.message : 'unknown'}`,
        );
        return { ...result, whatsappUrl };
      }
    }

    const result = await this.saveLocally(dto, 'No SMTP configured');
    return { ...result, whatsappUrl };
  }

  private buildWhatsAppUrl(dto: ContactDto): string {
    const lines = [
      `🛠️ *Harvest ERP – Support Request*`,
      ``,
      `👤 *Name:* ${dto.fullName}`,
      `📧 *Email:* ${dto.email}`,
      dto.phone ? `📱 *Phone:* ${dto.phone}` : null,
      `📋 *Type:* ${dto.inquiryType}`,
      `⚡ *Priority:* ${dto.priority || 'Normal'}`,
      ``,
      `📌 *Subject:* ${dto.subject}`,
      ``,
      `💬 *Details:*`,
      dto.message,
      dto.anyDeskId ? `\n🖥️ *AnyDesk ID:* ${dto.anyDeskId}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`;
  }

  private buildHtmlEmail(dto: ContactDto): string {
    let deviceRows = '';
    if (dto.deviceInfo) {
      try {
        const d = JSON.parse(dto.deviceInfo) as Record<string, string>;
        deviceRows = Object.entries(d)
          .map(
            ([k, v]) =>
              `<tr><td style="padding:6px 10px;font-weight:600;color:#64748b;white-space:nowrap;border-bottom:1px solid #f1f5f9;">${k}</td><td style="padding:6px 10px;color:#334155;border-bottom:1px solid #f1f5f9;">${v}</td></tr>`,
          )
          .join('');
      } catch {
        deviceRows = `<tr><td colspan="2" style="padding:6px 10px;color:#334155;">${dto.deviceInfo}</td></tr>`;
      }
    }

    const row = (label: string, value: string) =>
      `<tr>
        <td style="padding:8px 10px;font-weight:700;color:#475569;white-space:nowrap;border-bottom:1px solid #f1f5f9;width:140px;">${label}</td>
        <td style="padding:8px 10px;color:#1e293b;border-bottom:1px solid #f1f5f9;">${value}</td>
      </tr>`;

    const priorityColors: Record<string, string> = {
      urgent: '#dc2626',
      high: '#ea580c',
      normal: '#0284c7',
      low: '#16a34a',
    };
    const priorityColor = priorityColors[dto.priority || 'normal'] || '#0284c7';

    return `<!DOCTYPE html>
<html lang="ar" dir="ltr">
<head><meta charset="UTF-8"/><title>Support Request</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:Arial,sans-serif;">
<div style="max-width:680px;margin:32px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

  <!-- Header -->
  <div style="background:linear-gradient(135deg,#059669 0%,#0284c7 100%);padding:28px 32px;">
    <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">🛠️ Harvest ERP – Support Request</h1>
    <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">
      New ticket received • ${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo' })} (Cairo)
    </p>
  </div>

  <!-- Priority Badge -->
  <div style="padding:16px 32px;border-bottom:1px solid #f1f5f9;">
    <span style="display:inline-block;padding:4px 14px;background:${priorityColor};color:#fff;border-radius:999px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;">
      ${dto.priority || 'Normal'} Priority
    </span>
  </div>

  <!-- Contact Info -->
  <div style="padding:24px 32px;">
    <h2 style="margin:0 0 16px;font-size:15px;font-weight:700;color:#059669;text-transform:uppercase;letter-spacing:0.05em;">👤 Contact Information</h2>
    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;">
      ${row('Full Name', dto.fullName)}
      ${row('Email', `<a href="mailto:${dto.email}" style="color:#0284c7;">${dto.email}</a>`)}
      ${dto.phone ? row('Phone', `<a href="tel:${dto.phone}" style="color:#0284c7;">${dto.phone}</a>`) : ''}
      ${dto.anyDeskId ? row('AnyDesk ID', `<strong style="color:#7c3aed;font-size:16px;">${dto.anyDeskId}</strong>`) : ''}
    </table>
  </div>

  <!-- Issue Details -->
  <div style="padding:0 32px 24px;">
    <h2 style="margin:0 0 16px;font-size:15px;font-weight:700;color:#059669;text-transform:uppercase;letter-spacing:0.05em;">📋 Issue Details</h2>
    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;">
      ${row('Type', dto.inquiryType)}
      ${row('Subject', `<strong>${dto.subject}</strong>`)}
      ${dto.sourcePage ? row('Source Page', dto.sourcePage) : ''}
    </table>
    <div style="margin-top:16px;padding:16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;">
      <h3 style="margin:0 0 10px;font-size:13px;font-weight:700;color:#15803d;">💬 Message / Problem Description</h3>
      <p style="margin:0;color:#1e293b;white-space:pre-wrap;font-size:14px;line-height:1.7;">${dto.message}</p>
    </div>
  </div>

  ${
    deviceRows
      ? `<!-- Device & Browser Info -->
  <div style="padding:0 32px 24px;">
    <h2 style="margin:0 0 16px;font-size:15px;font-weight:700;color:#7c3aed;text-transform:uppercase;letter-spacing:0.05em;">🖥️ Device & Browser Information</h2>
    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;">
      ${deviceRows}
    </table>
  </div>`
      : ''
  }

  ${
    dto.appErrors
      ? `<!-- App Errors -->
  <div style="padding:0 32px 24px;">
    <h2 style="margin:0 0 16px;font-size:15px;font-weight:700;color:#dc2626;text-transform:uppercase;letter-spacing:0.05em;">⚠️ Application Error Report</h2>
    <pre style="margin:0;padding:16px;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;font-size:12px;color:#7f1d1d;white-space:pre-wrap;overflow-x:auto;">${dto.appErrors}</pre>
  </div>`
      : ''
  }

  <!-- Footer -->
  <div style="padding:16px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;text-align:center;">
    <p style="margin:0;font-size:12px;color:#94a3b8;">Sent from Harvest FP&amp;A System • Tenant: iDiibi Demo</p>
  </div>
</div>
</body>
</html>`;
  }

  private async sendViaSmtp(dto: ContactDto): Promise<MailResult> {
    const nodemailer = await import('nodemailer');

    const transporter = nodemailer.default.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT ?? '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });

    const smtpFrom =
      process.env.SMTP_FROM || 'Harvest Support <no-reply@harvest.local>';

    const mailOptions: Record<string, unknown> = {
      from: smtpFrom,
      to: SUPPORT_EMAIL,
      replyTo: dto.email,
      subject: `[${dto.inquiryType}][${dto.priority || 'Normal'}] ${dto.subject}`,
      html: this.buildHtmlEmail(dto),
    };

    // Attach file if provided
    if (dto.attachmentBase64 && dto.attachmentName) {
      mailOptions['attachments'] = [
        {
          filename: dto.attachmentName,
          content: Buffer.from(dto.attachmentBase64, 'base64'),
          contentType: dto.attachmentMime || 'application/octet-stream',
        },
      ];
    }

    await transporter.sendMail(mailOptions);
    this.logger.log(`Support email sent to ${SUPPORT_EMAIL} from ${dto.email}`);
    return { success: true, method: 'smtp', message: 'Email sent successfully' };
  }

  private async saveLocally(dto: ContactDto, reason: string): Promise<MailResult> {
    this.logger.log(`Saving support message locally (${reason})`);
    try {
      await this.prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS support_messages (
          id INT AUTO_INCREMENT PRIMARY KEY,
          full_name VARCHAR(200) NOT NULL,
          email VARCHAR(200) NOT NULL,
          phone VARCHAR(50),
          inquiry_type VARCHAR(100) NOT NULL,
          subject VARCHAR(500) NOT NULL,
          message TEXT NOT NULL,
          priority VARCHAR(50) DEFAULT 'normal',
          any_desk_id VARCHAR(100),
          source_page VARCHAR(200),
          device_info TEXT,
          app_errors TEXT,
          has_attachment TINYINT(1) DEFAULT 0,
          attachment_name VARCHAR(260),
          status VARCHAR(50) DEFAULT 'pending',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await this.prisma.$executeRawUnsafe(
        `INSERT INTO support_messages
          (full_name, email, phone, inquiry_type, subject, message, priority, any_desk_id, source_page, device_info, app_errors, has_attachment, attachment_name)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        dto.fullName,
        dto.email,
        dto.phone || null,
        dto.inquiryType,
        dto.subject,
        dto.message,
        dto.priority || 'normal',
        dto.anyDeskId || null,
        dto.sourcePage || null,
        dto.deviceInfo || null,
        dto.appErrors || null,
        dto.attachmentBase64 ? 1 : 0,
        dto.attachmentName || null,
      );

      return {
        success: true,
        method: 'local',
        message: 'Support message saved. Configure SMTP to send emails automatically.',
      };
    } catch (error) {
      this.logger.error(
        `Failed to save support message: ${error instanceof Error ? error.message : 'unknown'}`,
      );
      return { success: false, method: 'local', message: 'Failed to save support message.' };
    }
  }
}
