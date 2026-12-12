import { GAME_TITLE } from "@/lib/game/brand";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./journey.css";

export const metadata: Metadata = {
  title: GAME_TITLE + " · 修仙人生模拟",
  description: "一场从灵根、命格与选择开始的修仙人生模拟。灵根只决定起点，不决定你能走到哪里。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b1518",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <a href="#main-content" className="skip-link">跳到主要内容</a>
        <main id="main-content">{children}</main>
      </body>
    </html>
  );
}
