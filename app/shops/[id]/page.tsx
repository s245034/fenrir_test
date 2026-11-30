import Image from "next/image";
import { notFound } from "next/navigation";
import BackButton from "@/components/BackButton";
import SearchErrorMessage from "@/components/SearchErrorMessage";
import { getShopById } from "@/lib/hotpepper";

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

  return (
    <main className="mx-auto max-w-2xl p-4">
      <BackButton />

      <Image
        src={shop.photo.pc.l}
        alt={shop.name}
        width={238}
        height={238}
        className="mt-4 h-[238px] w-[238px] object-cover"
      />

      <h1 className="mt-4 text-xl font-bold">{shop.name}</h1>

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="font-bold">住所</dt>
        <dd>{shop.address}</dd>
        <dt className="font-bold">営業時間</dt>
        <dd>{shop.open}</dd>
        <dt className="font-bold">定休日</dt>
        <dd>{shop.close}</dd>
      </dl>
    </main>
  );
}
