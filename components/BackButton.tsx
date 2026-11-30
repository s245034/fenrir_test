"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  function handleBack() {
    // URL を直接開いたときなど、戻る先の履歴がない場合はトップへ
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="min-h-12 text-blue-600 underline"
    >
      ← 一覧に戻る
    </button>
  );
}
