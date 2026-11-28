import type { StoreSettings } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const STORE_SETTINGS_ID = "default";

export const DEFAULT_STORE_SETTINGS: Omit<StoreSettings, "updatedAt"> = {
  id: STORE_SETTINGS_ID,
  storeName: "PhoneStore",
  tagline: "Premium smartphones, straightforward buying",
  supportEmail: "support@phonestore.com",
  supportPhone: "+1 (555) 012-3456",
  address: "100 Market Street",
  city: "San Francisco",
  postalCode: "94105",
  currency: "USD",
  shippingFee: 15,
  freeShippingThreshold: 500,
  isOpen: true,
  announcement: null,
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const row = await prisma.storeSettings.findUnique({
    where: { id: STORE_SETTINGS_ID },
  });

  if (row) {
    return row;
  }

  return prisma.storeSettings.create({
    data: DEFAULT_STORE_SETTINGS,
  });
}

export function resolveShippingFee(
  subtotal: number,
  settings: Pick<StoreSettings, "shippingFee" | "freeShippingThreshold">,
): number {
  if (
    settings.freeShippingThreshold != null &&
    subtotal >= settings.freeShippingThreshold
  ) {
    return 0;
  }
  return settings.shippingFee;
}