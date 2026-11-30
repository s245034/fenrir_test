import Link from "next/link";
import type { SearchErrorReason } from "@/lib/hotpepper";

// 失敗の種類ごとに、利用者に見せる文章
const MESSAGES: Record<SearchErrorReason, string> = {
  unavailable:
    "現在、検索サービスを利用できません。時間をおいても解決しない場合は、管理者にお問い合わせください。",
  temporary: "通信に失敗しました。時間をおいて、もう一度お試しください。",
  invalidParams: "検索条件が正しくありません。検索条件を選び直してください。",
};

type Props = {
  reason: SearchErrorReason;
  retryHref: string; // 「もう一度試す」で開き直す URL
};

export default function SearchErrorMessage({ reason, retryHref }: Props) {
  return (
    <div className="mt-4">
      <p>{MESSAGES[reason]}</p>

      <div className="mt-4 flex gap-4">
        {reason === "temporary" && (
          // <Link> ではなく <a> にして、ページを丸ごと読み込み直す
          <a href={retryHref} className="rounded border px-4 py-2">
            もう一度試す
          </a>
        )}
        {reason === "invalidParams" && (
          <Link href="/" className="rounded border px-4 py-2">
            検索条件に戻る
          </Link>
        )}
      </div>
    </div>
  );
}
