import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./ui/sidebar";

export const metadata: Metadata = {
  title: "Smart Finance Dashboard",
  description: "실시간 금융 정보 및 시장 동향 분석 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body className="antialiased">
        <div className="min-h-screen bg-slate-100 lg:flex">
          <Sidebar />

          <div className="min-w-0 flex-1">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}