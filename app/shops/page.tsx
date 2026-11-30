import Image from "next/image";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import SearchErrorMessage from "@/components/SearchErrorMessage";
import { searchShops } from "@/lib/hotpepper";
import { shopsUrl } from "@/lib/shopsUrl";

export default async function ShopsPage({ searchParams }: PageProps<"/shops">) {
  // 1. URL の ? の後ろの値を読み取る
  const params = await searchParams;
  const lat = toNumber(params.lat);
  const lng = toNumber(params.lng);
  const range = toNumber(params.range) ?? 3;
  const page = toNumber(params.page) ?? 1;

  // 2. 現在地がないときは、検索条件に戻ってもらう
  if (lat === undefined || lng === undefined) {
    return (
      <main className="mx-auto max-w-2xl p-4">
        <p>現在地が指定されていません。</p>
        <Link href="/" className="text-blue-600 underline">
          検索条件に戻る
        </Link>
      </main>
    );
  }

  // 3. ホットペッパーに問い合わせる（ここで fetch される）
  const result = await searchShops(lat, lng, range, page);

  // 4. 失敗したときは、原因に合わせた案内を出す
  if (!result.ok) {
    return (
      <main className="mx-auto max-w-2xl p-4">
        <Link href="/" className="text-blue-600 underline">
          ← 検索条件に戻る
        </Link>
        <SearchErrorMessage
          reason={result.reason}
          retryHref={shopsUrl(lat, lng, range, page)}
        />
      </main>
    );
  }

  const { shops, total, totalPages } = result;

  return (
    <main className="mx-auto max-w-2xl p-4">
      <Link href="/" className="text-blue-600 underline">
        ← 検索条件に戻る
      </Link>

      {total === 0 ? (
        // 5. 0件のとき
        <p className="mt-4">
          近くにお店が見つかりませんでした。半径を広げてお試しください。
        </p>
      ) : (
        // 6. 1件以上のとき
        <>
          <p className="mt-4">全{total}件（現在地から近い順）</p>

          <ul className="mt-4 flex flex-col gap-4">
            {shops.map((shop) => (
              <li key={shop.id}>
                <Link
                  href={`/shops/${shop.id}`}
                  className="flex gap-4 rounded border p-2 hover:bg-gray-50"
                >
                  <Image
                    src={shop.photo.pc.m}
                    alt={shop.name}
                    width={100}
                    height={100}
                    className="h-[100px] w-[100px] shrink-0 object-cover"
                  />
                  <div>
                    <p className="font-bold">{shop.name}</p>
                    <p className="text-sm text-gray-600">{shop.access}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            lat={lat}
            lng={lng}
            range={range}
          />
        </>
      )}
    </main>
  );
}

// URL から来た値（文字列）を数値に変える。変えられないときは undefined
function toNumber(value: string | string[] | undefined): number | undefined {
  if (typeof value !== "string" || value === "") {
    return undefined;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}
