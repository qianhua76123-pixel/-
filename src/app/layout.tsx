import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "@/styles/medieval-theme.css";

const inter = Inter({ 
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "如果世界只有猫 - 中世纪猫画博物馆",
  description: "在这座中世纪猫画博物馆中扮演鉴定师，对比真品与展品，找出赝品中的破绽。识别成功后，假画中的猫会跳出画框逃跑。",
  keywords: ["猫", "中世纪", "艺术", "游戏", "鉴真", "找不同", "博物馆"],
  authors: [{ name: "Cat Art Detective" }],
  creator: "Cat Art Detective Team",
  publisher: "Cat Art Detective",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://cat-art-detective.vercel.app"),
  openGraph: {
    type: "website",
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    title: "如果世界只有猫 - 中世纪猫画博物馆",
    description: "你能看出这只猫是真是假吗？",
    siteName: "如果世界只有猫",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "如果世界只有猫 - 游戏封面",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "如果世界只有猫 - 中世纪猫画博物馆",
    description: "你能看出这只猫是真是假吗？",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "猫猫博物馆",
  },
};

export const viewport: Viewport = {
  themeColor: "#F5E6C8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        {/* 全局背景装饰 */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-parchment/50 to-parchment-dark/30" />
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-gold-leaf/20 to-transparent" />
        </div>
        
        {/* 主要内容区域 */}
        <div className="relative z-10 min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
