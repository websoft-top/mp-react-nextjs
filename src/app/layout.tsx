import type { Metadata } from "next";
import { AntdRegistry } from '@ant-design/nextjs-registry';
import ThemeProvider from '@/components/theme/ThemeProvider';
import "./globals.css";

export const metadata: Metadata = {
  title: "WebSoft Admin - 企业级管理后台系统",
  description: "基于 Next.js + Ant Design 的现代化企业级管理后台系统",
  keywords: ["管理后台", "企业级", "Next.js", "Ant Design", "React", "TypeScript"],
  authors: [{ name: "WebSoft Team" }],
  creator: "WebSoft Team",
  publisher: "WebSoft",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WebSoft Admin",
  },
  applicationName: "WebSoft Admin",
  referrer: "origin-when-cross-origin",
  category: "business",
  classification: "business",
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "WebSoft Admin",
    "application-name": "WebSoft Admin",
    "msapplication-TileColor": "#1890ff",
    "msapplication-config": "/browserconfig.xml",
    "theme-color": "#1890ff",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh">
      <body>
        <AntdRegistry>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
