import type { Metadata } from "next";
import "./globals.css";
import TopBar from "@/components/TopBar";
import OverlayPortrait from "@/components/OverlayPortrait";
import LogoutConfirm from "@/components/LogoutConfirm";
import SfxProvider from "@/components/SfxProvider";
import AccountPanel from "@/components/AccountPanel";

export const metadata: Metadata = {
  title: "Statix",
  description: "Aplikasi pembelajaran statistika untuk siswa SMK",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('statix:theme');var theme=t==='dark'?'dark':'light';document.documentElement.setAttribute('data-theme',theme);}catch(e){document.documentElement.setAttribute('data-theme','light');}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <TopBar />
        <div className="flex-1 flex flex-col">{children}</div>
        <OverlayPortrait />
        <LogoutConfirm />
        <AccountPanel />
        <SfxProvider />
      </body>
    </html>
  );
}
