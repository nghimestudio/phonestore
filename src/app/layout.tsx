import type { Metadata } from "next";
import { Geist_Mono, Outfit, Syne } from "next/font/google";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { getStoreSettings } from "@/lib/store-settings";
import "./globals.css";

const display = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const store = await getStoreSettings();
  return {
    title: {
      default: `${store.storeName} — Premium Smartphones`,
      template: `%s | ${store.storeName}`,
    },
    description:
      store.tagline ??
      "Shop the latest smartphones from Apple, Samsung, Google, Xiaomi, and more.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const store = await getStoreSettings();

  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {store.announcement ? (
          <AnnouncementBanner message={store.announcement} />
        ) : null}
        <Navbar storeName={store.storeName} />
        <main className="flex-1">{children}</main>
        <Footer storeName={store.storeName} tagline={store.tagline} />
      </body>
    </html>
  );
}