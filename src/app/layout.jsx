import { Inter, Cairo, JetBrains_Mono } from "next/font/local";
import "./globals.css";

const inter = Inter({
  src: [
    { path: "../../public/fonts/inter-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/inter-500.woff2", weight: "500", style: "normal" },
    { path: "../../public/fonts/inter-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/inter-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const cairo = Cairo({
  src: [
    { path: "../../public/fonts/cairo-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/cairo-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/cairo-700.woff2", weight: "700", style: "normal" },
    { path: "../../public/fonts/cairo-ar-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/cairo-ar-600.woff2", weight: "600", style: "normal" },
    { path: "../../public/fonts/cairo-ar-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-cairo",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  src: [
    { path: "../../public/fonts/jetbrains-400.woff2", weight: "400", style: "normal" },
    { path: "../../public/fonts/jetbrains-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-jetbrains",
  display: "swap",
});

const SITE_URL = "https://matjari.app";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Matjari — Point de vente et gestion de stock",
    template: "%s | Matjari",
  },
  description:
    "Matjari est la plateforme complète de point de vente : gestion des produits, des ventes, des commandes, du stock, des créances et des employés. Conçue pour les commerces de Tunisie.",
  keywords: [
    "Matjari",
    "point de vente",
    "POS",
    "gestion de stock",
    "gestion des ventes",
    "gestion des commandes",
    "créances",
    "gestion des employés",
    "Tunisie",
    "commerce",
  ],
  authors: [{ name: "Matjari" }],
  creator: "Matjari",
  publisher: "Matjari",
  applicationName: "Matjari",
  alternates: {
    canonical: SITE_URL,
    languages: {
      "fr-FR": SITE_URL,
      "ar-TN": `${SITE_URL}/ar`,
    },
  },
  openGraph: {
    title: "Matjari — Point de vente et gestion de stock",
    description:
      "La plateforme complète de point de vente : produits, ventes, commandes, stock, créances et employés.",
    url: SITE_URL,
    siteName: "Matjari",
    type: "website",
    locale: "fr_FR",
    alternateLocale: "ar_TN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Matjari — Point de vente et gestion de stock",
    description:
      "La plateforme complète de point de vente pour vos commerces.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/favicon.svg",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f97316" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1320" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="fr"
      dir="rtl"
      className={`${inter.variable} ${cairo.variable} ${jetbrains.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
