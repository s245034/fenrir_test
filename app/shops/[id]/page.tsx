import Image from "next/image";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import SearchErrorMessage from "@/components/SearchErrorMessage";
import { getShopById, type Shop } from "@/lib/hotpepper";

export default async function ShopDetailPage({
  params,
}: PageProps<"/shops/[id]">) {
  const { id } = await params;
  const result = await getShopById(id);

  if (!result.ok) {
    return (
      <main className="mx-auto max-w-2xl p-4">
        <BackButton />
        <SearchErrorMessage
          reason={result.reason}
          retryHref={`/shops/${encodeURIComponent(id)}`}
        />
      </main>
    );
  }

  const { shop } = result;
  if (!shop) {
    // loading.tsx で先に送信が始まっているため、HTTP ステータスは 404 にならず 200 のまま
    // （Next.js が noindex を付ける。公式ドキュメント not-found.md の仕様）
    notFound();
  }

  const details: [string, string][] = [
    ["住所", shop.address],
    ["営業時間", shop.open],
    ["定休日", shop.close],
    ["ジャンル", shop.genre.name],
    ["予算", shop.budget.average],
    ["最寄駅", shop.station_name],
    ["席数", shop.capacity ? `${shop.capacity}席` : ""],
    ["個室", shop.private_room],
    ["禁煙・喫煙", shop.non_smoking],
    ["カード", shop.card],
    ["Wi-Fi", shop.wifi],
    ["駐車場", shop.parking],
    ["お子様連れ", shop.child],
  ];

  return (
    <main className="mx-auto max-w-2xl p-4">
      <BackButton />

      <Image
        src={shop.photo.pc.l}
        alt={shop.name}
        width={238}
        height={238}
        className="mx-auto mt-4 h-[238px] w-[238px] object-cover"
      />

      <h1 className="mt-4 text-xl font-bold">{shop.name}</h1>

      <a
        href={directionsUrl(shop)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex min-h-12 w-full items-center justify-center rounded border font-bold"
      >
        Google マップで経路を見る
      </a>

      <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-3">
        {details
          // API は情報がない項目を空文字で返すため、表示しない
          .filter(([, value]) => value !== "")
          .map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-bold whitespace-nowrap">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
      </dl>
    </main>
  );
}

// Google Maps URLs の経路案内。出発地を省略すると端末の現在地が使われ、APIキーは不要
// https://developers.google.com/maps/documentation/urls/get-started
function directionsUrl(shop: Shop): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${shop.lat},${shop.lng}`,
  });
  return `https://www.google.com/maps/dir/?${params}`;
}
