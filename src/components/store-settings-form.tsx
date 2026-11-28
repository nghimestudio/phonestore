"use client";

import { useActionState } from "react";
import type { StoreSettings } from "@prisma/client";
import type { ActionState } from "@/actions/auth";
import { Alert, Button, Input, Label, TextArea } from "@/components/ui";

export function StoreSettingsForm({
  action,
  settings,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  settings: StoreSettings;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className="space-y-6 border border-[var(--line)] bg-white p-6"
    >
      <SettingsSection title="Brand & contact">
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="storeName">Store name</Label>
            <Input
              id="storeName"
              name="storeName"
              required
              defaultValue={settings.storeName}
            />
          </div>
          <div>
            <Label htmlFor="currency">Currency (ISO)</Label>
            <Input
              id="currency"
              name="currency"
              required
              maxLength={3}
              defaultValue={settings.currency}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input
              id="tagline"
              name="tagline"
              defaultValue={settings.tagline ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="supportEmail">Support email</Label>
            <Input
              id="supportEmail"
              name="supportEmail"
              type="email"
              required
              defaultValue={settings.supportEmail}
            />
          </div>
          <div>
            <Label htmlFor="supportPhone">Support phone</Label>
            <Input
              id="supportPhone"
              name="supportPhone"
              defaultValue={settings.supportPhone ?? ""}
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Location" showTopBorder>
        <FormGrid>
          <div className="sm:col-span-2">
            <Label htmlFor="address">Street address</Label>
            <Input
              id="address"
              name="address"
              defaultValue={settings.address ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="city">City</Label>
            <Input id="city" name="city" defaultValue={settings.city ?? ""} />
          </div>
          <div>
            <Label htmlFor="postalCode">Postal code</Label>
            <Input
              id="postalCode"
              name="postalCode"
              defaultValue={settings.postalCode ?? ""}
            />
          </div>
        </FormGrid>
      </SettingsSection>

      <SettingsSection title="Shipping & storefront" showTopBorder>
        <FormGrid>
          <div>
            <Label htmlFor="shippingFee">Shipping fee</Label>
            <Input
              id="shippingFee"
              name="shippingFee"
              type="number"
              step="0.01"
              min={0}
              required
              defaultValue={settings.shippingFee}
            />
          </div>
          <div>
            <Label htmlFor="freeShippingThreshold">
              Free shipping threshold
            </Label>
            <Input
              id="freeShippingThreshold"
              name="freeShippingThreshold"
              type="number"
              step="0.01"
              min={0}
              placeholder="Optional"
              defaultValue={settings.freeShippingThreshold ?? ""}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="announcement">Storefront announcement</Label>
            <TextArea
              id="announcement"
              name="announcement"
              rows={3}
              placeholder="Shown as a banner site-wide when set"
              defaultValue={settings.announcement ?? ""}
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="isOpen"
              name="isOpen"
              type="checkbox"
              defaultChecked={settings.isOpen}
              className="h-4 w-4 rounded border-[var(--line)] accent-[var(--accent)]"
            />
            <Label htmlFor="isOpen" className="mb-0">
              Store is open for orders
            </Label>
          </div>
        </FormGrid>
      </SettingsSection>

      {state.error ? <Alert>{state.error}</Alert> : null}
      {state.success ? (
        <p className="text-sm font-medium text-[var(--accent)]">{state.success}</p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Saving..." : "Save store settings"}
      </Button>
    </form>
  );
}

function SettingsSection({
  title,
  showTopBorder,
  children,
}: {
  title: string;
  showTopBorder?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={showTopBorder ? "border-t border-[var(--line)] pt-6" : ""}>
      <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FormGrid({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>;
}