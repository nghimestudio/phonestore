import twilio from "twilio";
import { formatPrice } from "@/lib/utils";

function isTwilioConfigured(): boolean {
  return Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_PHONE_NUMBER,
  );
}

/**
 * Best-effort cleanup for Twilio. Use E.164 at checkout (e.g. +84901234567);
 * numbers without a leading "+" are sent as-is and may be rejected by Twilio.
 */
export function normalizePhoneForSms(phone: string): string {
  const trimmed = phone.trim();
  const compact = trimmed.replace(/[\s().-]/g, "");
  if (compact.startsWith("+")) {
    return compact;
  }
  return compact;
}

export async function sendOrderConfirmationSms({
  to,
  orderId,
  total,
  storeName,
}: {
  to: string;
  orderId: string;
  total: number;
  storeName: string;
}): Promise<void> {
  if (!isTwilioConfigured()) {
    console.warn(
      "[twilio] Order confirmation SMS skipped: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, or TWILIO_PHONE_NUMBER is not set",
    );
    return;
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID!;
  const authToken = process.env.TWILIO_AUTH_TOKEN!;
  const from = process.env.TWILIO_PHONE_NUMBER!;
  const toNumber = normalizePhoneForSms(to);
  const shortOrderId = orderId.slice(-8).toUpperCase();
  const totalLabel = formatPrice(total);
  const body = `${storeName}: Order #${shortOrderId} confirmed (${totalLabel}). Thank you for your purchase!`;

  try {
    const client = twilio(accountSid, authToken);
    await client.messages.create({
      body,
      from,
      to: toNumber,
    });
  } catch (error) {
    console.warn("[twilio] Failed to send order confirmation SMS:", error);
  }
}