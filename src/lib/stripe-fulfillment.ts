import { revalidatePath } from "next/cache";
import { OrderStatus } from "@prisma/client";
import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/store-settings";
import { sendOrderConfirmationSms } from "@/lib/twilio";

export type FulfillStripeOrderResult = {
  fulfilled: boolean;
  newlyPaid: boolean;
};

export async function fulfillStripeOrder(
  orderId: string,
): Promise<FulfillStripeOrderResult> {
  const txResult = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      return { fulfilled: false, newlyPaid: false };
    }

    if (order.status === OrderStatus.PAID) {
      return { fulfilled: true, newlyPaid: false };
    }

    if (order.paymentMethod !== "STRIPE") {
      return { fulfilled: false, newlyPaid: false };
    }

    for (const item of order.items) {
      if (!item.productId) {
        continue;
      }
      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });
      if (!product || product.stock < item.quantity) {
        throw new Error(`Insufficient stock for ${item.productName}`);
      }
    }

    for (const item of order.items) {
      if (!item.productId) {
        continue;
      }
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    await tx.cartItem.deleteMany({ where: { userId: order.userId } });
    await tx.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.PAID },
    });

    return { fulfilled: true, newlyPaid: true };
  });

  const { fulfilled, newlyPaid } = txResult;

  if (fulfilled) {
    revalidatePath("/orders");
    revalidatePath("/cart");
    revalidatePath("/admin");
    revalidatePath(`/orders/${orderId}`);
  }

  if (newlyPaid) {
    const paidOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { phone: true, total: true },
    });
    if (paidOrder) {
      const store = await getStoreSettings();
      await sendOrderConfirmationSms({
        to: paidOrder.phone,
        orderId,
        total: paidOrder.total,
        storeName: store.storeName,
      });
    }
  }

  return { fulfilled, newlyPaid };
}

export async function fulfillStripeOrderFromSession(
  session: Stripe.Checkout.Session,
): Promise<string | null> {
  if (session.payment_status !== "paid") {
    return null;
  }

  const orderId =
    session.metadata?.orderId ?? session.client_reference_id ?? null;

  if (!orderId) {
    return null;
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    return null;
  }

  if (
    order.stripeCheckoutSessionId &&
    order.stripeCheckoutSessionId !== session.id
  ) {
    return null;
  }

  if (!order.stripeCheckoutSessionId) {
    await prisma.order.update({
      where: { id: orderId },
      data: { stripeCheckoutSessionId: session.id },
    });
  }

  await fulfillStripeOrder(orderId);
  return orderId;
}