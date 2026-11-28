import { updateStoreSettingsAction } from "@/actions/store";
import { StoreSettingsForm } from "@/components/store-settings-form";
import { getStoreSettings } from "@/lib/store-settings";

export default async function AdminStorePage() {
  const settings = await getStoreSettings();

  return (
    <div className="max-w-3xl">
      <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
        Store settings
      </h2>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Configure branding, contact details, shipping rules, and the storefront
        announcement banner.
      </p>
      <div className="mt-8">
        <StoreSettingsForm action={updateStoreSettingsAction} settings={settings} />
      </div>
    </div>
  );
}