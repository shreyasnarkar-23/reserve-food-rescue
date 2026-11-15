/**
 * ReServe Notification Service
 */

import { prisma } from "../prisma/client";

export interface EmailMessage {
  to: string;
  subject: string;
  body: string;
}

export interface WhatsAppMessage {
  toPhone: string;
  messageText: string;
}

export interface IEmailProvider {
  sendEmail(msg: EmailMessage): Promise<boolean>;
}

export interface IWhatsAppProvider {
  sendMessage(msg: WhatsAppMessage): Promise<boolean>;
}

export class MockConsoleEmailProvider implements IEmailProvider {
  async sendEmail(msg: EmailMessage): Promise<boolean> {
    console.log(`[MOCK EMAIL SENT] To: ${msg.to} | Subject: ${msg.subject}`);
    return true;
  }
}

export class MockWhatsAppProvider implements IWhatsAppProvider {
  async sendMessage(msg: WhatsAppMessage): Promise<boolean> {
    console.log(`[MOCK WHATSAPP LOG] To: ${msg.toPhone} | Message: ${msg.messageText}`);
    return true;
  }
}

export const emailProvider = new MockConsoleEmailProvider();
export const whatsAppProvider = new MockWhatsAppProvider();

export async function sendInAppNotification(
  userId: string,
  title: string,
  message: string,
  type: "DONATION" | "OFFER" | "DELIVERY" | "VERIFICATION" | "COMPLAINT" | "SYSTEM",
  linkUrl?: string
) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        linkUrl,
      },
    });
  } catch (err) {
    console.error("Failed to persist notification:", err);
    return null;
  }
}
