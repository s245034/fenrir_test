import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "近くのお店を探す",
  description: "現在地の近くの飲食店を、ホットペッパーグルメから検索できます。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <div className="flex-1">{children}</div>

        {/* ホットペッパーグルメ Webサービスの利用規約で表示が義務付けられているクレジット */}
        <footer className="border-t p-4 text-center text-xs text-gray-600">
          <p>【画像提供：ホットペッパー グルメ】</p>
          <p>
            <a href="http://webservice.recruit.co.jp/" className="underline">
              Powered by ホットペッパーグルメ Webサービス
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
