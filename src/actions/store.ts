"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { STORE_SETTINGS_ID } from "@/lib/store-settings";
import { prisma } from "@/lib/prisma";
import { storeSettingsSchema } from "@/lib/validators";
import type { ActionState } from "@/actions/auth";

async function requireAdmin() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
}

export async function updateStoreSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = storeSettingsSchema.safeParse({
    storeName: formData.get("storeName"),
    tagline: formData.get("tagline") || "",
    supportEmail: formData.get("supportEmail"),
    supportPhone: formData.get("supportPhone") || "",
    address: formData.get("address") || "",
    city: formData.get("city") || "",
    postalCode: formData.get("postalCode") || "",
    currency: formData.get("currency"),
    shippingFee: formData.get("shippingFee"),
    freeShippingThreshold: formData.get("freeShippingThreshold") || "",
    isOpen: formData.get("isOpen") === "on",
    announcement: formData.get("announcement") || "",
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid store settings",
    };
  }

  const freeShippingThreshold =
    parsed.data.freeShippingThreshold === "" ||
    parsed.data.freeShippingThreshold === undefined
      ? null
      : Number(parsed.data.freeShippingThreshold);

  await prisma.storeSettings.upsert({
    where: { id: STORE_SETTINGS_ID },
    create: {
      id: STORE_SETTINGS_ID,
      storeName: parsed.data.storeName,
      tagline: parsed.data.tagline || null,
      supportEmail: parsed.data.supportEmail,
      supportPhone: parsed.data.supportPhone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      postalCode: parsed.data.postalCode || null,
      currency: parsed.data.currency,
      shippingFee: parsed.data.shippingFee,
      freeShippingThreshold,
      isOpen: parsed.data.isOpen,
      announcement: parsed.data.announcement || null,
    },
    update: {
      storeName: parsed.data.storeName,
      tagline: parsed.data.tagline || null,
      supportEmail: parsed.data.supportEmail,
      supportPhone: parsed.data.supportPhone || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      postalCode: parsed.data.postalCode || null,
      currency: parsed.data.currency,
      shippingFee: parsed.data.shippingFee,
      freeShippingThreshold,
      isOpen: parsed.data.isOpen,
      announcement: parsed.data.announcement || null,
    },
  });

  revalidatePath("/admin/store");
  revalidatePath("/checkout");
  revalidatePath("/");
  revalidatePath("/", "layout");

  return { success: "Store settings saved." };
}