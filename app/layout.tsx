import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { SiteProvider } from "@/components/providers";
import { copy, profile } from "@/lib/content";
import { accents } from "@/lib/os";
import { THEME_STORAGE_KEY, themeColors } from "@/lib/theme";
import "./globals.css";

const text = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

const bootstrap = `(function(){try{
var d=document.documentElement,s=localStorage;
d.dataset.theme=s.getItem('${THEME_STORAGE_KEY}')==='dark'?'dark':'light';
d.lang=s.getItem('mr-locale')||'fr';
var a=${JSON.stringify(accents)}[(JSON.parse(s.getItem('mr-preferences')||'{}')).accent];
if(a)d.style.setProperty('--accent',a);
d.querySelector('meta[name=theme-color]')?.setAttribute('content',d.dataset.theme==='dark'?'${themeColors.dark}':'${themeColors.light}');
}catch(e){d.dataset.theme='light';d.lang='fr';}})();`;

const siteUrl = (() => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return new URL("http://localhost:3000");
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return new URL("http://localhost:3000");
  }
})();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: copy.fr.meta.title,
    template: `%s`,
  },
  description: copy.fr.meta.description,
  applicationName: `${profile.firstName} ${profile.lastName}`,
  authors: [{ name: profile.fullName }],
  keywords: [
    "Mandimbisoa Randy",
    "développeur full-stack",
    "développeur back-end",
    "Java",
    "Python",
    "React",
    "Next.js",
    "Laravel",
    "Quarkus",
    "Antananarivo",
    "Madagascar",
  ],
  openGraph: {
    type: "profile",
    locale: "fr_MA",
    alternateLocale: ["en_US"],
    title: copy.fr.meta.title,
    description: copy.fr.meta.description,
    siteName: `${profile.firstName} ${profile.lastName}`,
  },
  twitter: {
    card: "summary_large_image",
    title: copy.fr.meta.title,
    description: copy.fr.meta.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: themeColors.light,
};

export default function RootLayout(props: LayoutProps<"/">) {
  const { children } = props;

  return (
    <html
      lang="fr"
      data-theme="light"
      className={`${text.variable} ${mono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body>
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
