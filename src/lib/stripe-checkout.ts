import type { CartItem, Product, StoreSettings } from "@prisma/client";
import type { Order } from "@prisma/client";
import type Stripe from "stripe";
import { getAppBaseUrl, getStripe } from "@/lib/stripe";

type CartLine = CartItem & { product: Product };

export async function createStripeCheckoutSession(params: {
  order: Order;
  cartItems: CartLine[];
  shippingFee: number;
  storeSettings: StoreSettings;
  userId: string;
}): Promise<Stripe.Checkout.Session> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Stripe is not configured");
  }

  const currency = params.storeSettings.currency.toLowerCase();
  const baseUrl = await getAppBaseUrl();

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
    params.cartItems.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency,
        unit_amount: Math.round(item.product.price * 100),
        product_data: {
          name: item.product.name,
          images: item.product.imageUrl ? [item.product.imageUrl] : undefined,
        },
      },
    }));

  if (params.shippingFee > 0) {
    lineItems.push({
      quantity: 1,
      price_data: {
        currency,
        unit_amount: Math.round(params.shippingFee * 100),
        product_data: { name: "Shipping" },
      },
    });
  }

  return stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: undefined,
    line_items: lineItems,
    success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/checkout?cancelled=1`,
    client_reference_id: params.order.id,
    metadata: {
      orderId: params.order.id,
      userId: params.userId,
    },
  });
}