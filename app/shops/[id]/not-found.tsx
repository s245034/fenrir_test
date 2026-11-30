import Link from "next/link";

export default function ShopNotFound() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <p>お店が見つかりませんでした。掲載が終了した可能性があります。</p>
      <Link href="/" className="text-blue-600 underline">
        検索条件に戻る
      </Link>
    </main>
  );
}
