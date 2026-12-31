import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Prompt } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const prompt = Prompt({
  variable: "--font-prompt",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "W Studio Wedding — Manager Work Calendar 2027",
  description: "ระบบปฏิทินวางแผนงานบริหาร สตูดิโอ คิวถ่ายพรีเวดดิ้ง และกลยุทธ์ประจำปี",
  appleWebApp: { capable: true, title: "W Studio", statusBarStyle: "default" },
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${cormorant.variable} ${prompt.variable}`}>
      <body className="selection:bg-champagne/25 selection:text-espresso">{children}</body>
    </html>
  );
}
