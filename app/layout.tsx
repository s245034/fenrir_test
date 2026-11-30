import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import Header from "@/components/Header";
import "./globals.css";

// 日本語の文字は数が多くサブセットを事前読み込みできないため、latin だけ指定する
// （日本語の部分は、表示に必要な分だけ自動で読み込まれる）
const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ちかめし",
  description: "近くのご飯屋さんを探そう。現在地の周辺の飲食店を検索できます。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${notoSansJp.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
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
