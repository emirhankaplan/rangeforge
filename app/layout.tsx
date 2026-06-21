import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "RangeForge — Learn-by-doing security academy",
  description:
    "A cross-language offensive & defensive security academy: five Black Hat / Gray Hat books turned into interactive, auto-graded, network-isolated labs. Cinematic cyber-noir.",
};

export const viewport: Viewport = {
  themeColor: "#0A0D14",
  width: "device-width",
  initialScale: 1,
};

// Apply the saved theme before paint to avoid a flash (default: dark).
const themeBootstrap = `(function(){try{var t=localStorage.getItem('rf-theme')||'dark';document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body>
        {/* ambient fx layers */}
        <div className="fx fx-grid" aria-hidden />
        <div className="fx fx-sweep" aria-hidden />
        <div className="fx fx-noise" aria-hidden />
        <div className="fx fx-vignette" aria-hidden />

        <div className="stage">
          <Header />
          {children}
        </div>
      </body>
    </html>
  );
}
