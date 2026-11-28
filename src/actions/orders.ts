"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OrderStatus } from "@prisma/client";
import { auth } from "@/auth";
import { getCheckoutContext } from "@/lib/checkout-totals";
import { prisma } from "@/lib/prisma";
import { createStripeCheckoutSession } from "@/lib/stripe-checkout";
import { isStripeConfigured } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validators";
import { sendOrderConfirmationSms } from "@/lib/twilio";
import type { ActionState } from "@/actions/auth";

export async function placeOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Please log in to checkout" };
  }

  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    addressLine1: formData.get("addressLine1"),
    addressLine2: formData.get("addressLine2") || undefined,
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    paymentMethod: formData.get("paymentMethod"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid checkout data" };
  }

  const { storeSettings, items, subtotal, shippingFee, total } =
    await getCheckoutContext(session.user.id);

  if (!storeSettings.isOpen) {
    return { error: "The store is temporarily closed. Please try again later." };
  }

  if (items.length === 0) {
    return { error: "Your cart is empty" };
  }

  for (const item of items) {
    if (item.quantity > item.product.stock) {
      return {
        error: `Not enough stock for ${item.product.name}`,
      };
    }
  }

  if (parsed.data.paymentMethod === "STRIPE") {
    if (!isStripeConfigured()) {
      return {
        error:
          "Card payments are not configured yet. Choose cash on delivery or bank transfer, or ask the store admin to add Stripe keys.",
      };
    }

    const pendingOrder = await prisma.order.create({
      data: {
        userId: session.user.id,
        status: OrderStatus.PENDING,
        subtotal,
        shippingFee,
        total,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        addressLine1: parsed.data.addressLine1,
        addressLine2: parsed.data.addressLine2,
        city: parsed.data.city,
        postalCode: parsed.data.postalCode,
        paymentMethod: "STRIPE",
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            unitPrice: item.product.price,
            quantity: item.quantity,
          })),
        },
      },
    });

    const checkoutSession = await createStripeCheckoutSession({
      order: pendingOrder,
      cartItems: items,
      shippingFee,
      storeSettings,
      userId: session.user.id,
    });

    await prisma.order.update({
      where: { id: pendingOrder.id },
      data: { stripeCheckoutSessionId: checkoutSession.id },
    });

    if (!checkoutSession.url) {
      return { error: "Unable to start Stripe checkout. Please try again." };
    }

    redirect(checkoutSession.url);
  }

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        userId: session.user.id,
        status: OrderStatus.PENDING,
        subtotal,
        shippingFee,
        total,
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        addressLine1: parsed.data.addressLine1,
        addressLine2: parsed.data.addressLine2,
        city: parsed.data.city,
        postalCode: parsed.data.postalCode,
        paymentMethod: parsed.data.paymentMethod,
        items: {
          create: items.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            unitPrice: item.product.price,
            quantity: item.quantity,
          })),
        },
      },
    });

    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { userId: session.user.id } });
    return created;
  });

  await sendOrderConfirmationSms({
    to: order.phone,
    orderId: order.id,
    total: order.total,
    storeName: storeSettings.storeName,
  });

  revalidatePath("/orders");
  revalidatePath("/cart");
  revalidatePath("/admin");
  redirect(`/orders/${order.id}`);
}

export async function updateOrderStatusAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return;
  }

  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "") as OrderStatus;

  if (!Object.values(OrderStatus).includes(status)) {
    return;
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${orderId}`);
}