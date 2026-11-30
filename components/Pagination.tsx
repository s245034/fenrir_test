import Link from "next/link";
import { shopsUrl } from "@/lib/shopsUrl";

type Props = {
  currentPage: number;
  totalPages: number;
  lat: number;
  lng: number;
  range: number;
};

export default function Pagination({
  currentPage,
  totalPages,
  lat,
  lng,
  range,
}: Props) {
  return (
    <nav className="mt-6 flex items-center justify-center gap-4">
      {currentPage > 1 && (
        <Link
          href={shopsUrl(lat, lng, range, currentPage - 1)}
          className="flex min-h-12 items-center rounded border px-4"
        >
          ← 前へ
        </Link>
      )}

      <span>
        {currentPage} / {totalPages}ページ
      </span>

      {currentPage < totalPages && (
        <Link
          href={shopsUrl(lat, lng, range, currentPage + 1)}
          className="flex min-h-12 items-center rounded border px-4"
        >
          次へ →
        </Link>
      )}
    </nav>
  );
}
