import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Button } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { fulfillStripeOrderFromSession } from "@/lib/stripe-fulfillment";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function CheckoutSuccessPage({
  searchParams,
}: SuccessPageProps) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/checkout");
  }

  const { session_id: sessionId } = await searchParams;

  if (!sessionId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          Payment session not found
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Return to checkout and try again.
        </p>
        <Link href="/checkout" className="mt-6 inline-block">
          <Button>Back to checkout</Button>
        </Link>
      </div>
    );
  }

  if (!isStripeConfigured()) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          Stripe is not configured
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          Card payments cannot be confirmed on this environment.
        </p>
        <Link href="/checkout" className="mt-6 inline-block">
          <Button>Back to checkout</Button>
        </Link>
      </div>
    );
  }

  const stripe = getStripe()!;
  const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);

  const orderId = await fulfillStripeOrderFromSession(checkoutSession);

  if (!orderId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[var(--ink)]">
          Payment could not be confirmed
        </h1>
        <p className="mt-2 text-[var(--muted)]">
          If you were charged, contact support with your payment reference.
        </p>
        <Link href="/orders" className="mt-6 inline-block">
          <Button>View orders</Button>
        </Link>
      </div>
    );
  }

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== session.user.id) {
    redirect("/orders");
  }

  redirect(`/orders/${orderId}?paid=1`);
}