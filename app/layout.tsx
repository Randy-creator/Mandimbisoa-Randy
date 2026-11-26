import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Nunito } from "next/font/google";
import { SiteProvider } from "@/components/providers";
import { copy, profile } from "@/lib/content";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const text = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
});

const bootstrap = `(function(){try{
var d=document.documentElement,s=localStorage;
d.dataset.theme=s.getItem('mr-theme')==='dark'?'dark':'light';
d.lang=s.getItem('mr-locale')||'fr';
d.querySelector('meta[name=theme-color]')?.setAttribute('content',d.dataset.theme==='dark'?'#221a22':'#fffbf0');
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
  themeColor: "#fffbf0",
};

export default function RootLayout(props: LayoutProps<"/">) {
  const { children } = props;

  return (
    <html
      lang="fr"
      data-theme="light"
      className={`${display.variable} ${text.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      </head>
      <body className="min-h-full bg-bg text-fg">
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
