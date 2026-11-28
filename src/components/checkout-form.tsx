"use client";

import { useActionState } from "react";
import type { ActionState } from "@/actions/auth";
import { Alert, Button, Input, Label, Select } from "@/components/ui";

export function CheckoutForm({
  action,
  stripeEnabled,
  storeOpen,
  freeShippingThreshold,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  stripeEnabled: boolean;
  storeOpen: boolean;
  freeShippingThreshold: number | null;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className="space-y-4 border border-[var(--line)] bg-white p-5 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" required disabled={!storeOpen} />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" required disabled={!storeOpen} />
        </div>
        <div>
          <Label htmlFor="postalCode">Postal code</Label>
          <Input id="postalCode" name="postalCode" required disabled={!storeOpen} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="addressLine1">Address line 1</Label>
          <Input
            id="addressLine1"
            name="addressLine1"
            required
            disabled={!storeOpen}
          />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="addressLine2">Address line 2 (optional)</Label>
          <Input id="addressLine2" name="addressLine2" disabled={!storeOpen} />
        </div>
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" required disabled={!storeOpen} />
        </div>
        <div>
          <Label htmlFor="paymentMethod">Payment method</Label>
          <Select
            id="paymentMethod"
            name="paymentMethod"
            defaultValue="COD"
            disabled={!storeOpen}
          >
            <option value="COD">Cash on delivery</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
            {stripeEnabled ? (
              <option value="STRIPE">Credit / debit card (Stripe)</option>
            ) : null}
          </Select>
        </div>
      </div>

      {!stripeEnabled ? (
        <p className="text-sm text-[var(--muted)]">
          Card payments via Stripe are unavailable until{" "}
          <code className="text-xs">STRIPE_SECRET_KEY</code> and{" "}
          <code className="text-xs">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> are
          set. Cash on delivery and bank transfer still work.
        </p>
      ) : null}

      {freeShippingThreshold != null ? (
        <p className="text-sm text-[var(--muted)]">
          Free shipping on orders over ${freeShippingThreshold.toFixed(0)}.
        </p>
      ) : null}

      {state.error ? <Alert>{state.error}</Alert> : null}

      <Button
        type="submit"
        disabled={pending || !storeOpen}
        className="w-full sm:w-auto"
      >
        {pending ? "Processing..." : "Place order"}
      </Button>
    </form>
  );
}