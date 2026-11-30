"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ShopsError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  // 開発者が原因を調べられるように、ブラウザのコンソールに記録する
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h2 className="text-lg font-bold">検索に失敗しました</h2>
      <p className="mt-2">時間をおいて、もう一度お試しください。</p>
      <div className="mt-4 flex gap-4">
        <button onClick={() => retry()} className="rounded border px-4 py-2">
          もう一度試す
        </button>
        <Link href="/" className="rounded border px-4 py-2">
          検索条件に戻る
        </Link>
      </div>
    </main>
  );
}
