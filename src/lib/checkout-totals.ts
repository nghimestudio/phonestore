import { prisma } from "@/lib/prisma";
import { getStoreSettings, resolveShippingFee } from "@/lib/store-settings";

export async function getCheckoutContext(userId: string) {
  const [storeSettings, items] = await Promise.all([
    getStoreSettings(),
    prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    }),
  ]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  const shippingFee = resolveShippingFee(subtotal, storeSettings);
  const total = subtotal + shippingFee;

  return { storeSettings, items, subtotal, shippingFee, total };
}