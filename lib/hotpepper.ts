import "server-only";

const API_URL = "https://webservice.recruit.co.jp/hotpepper/gourmet/v1/";
const PER_PAGE = 10;

// API は1店舗あたり約60項目を返すが、画面で使う項目だけを定義している
export type Shop = {
  id: string;
  name: string;
  access: string;
  address: string;
  open: string;
  close: string;
  lat: number;
  lng: number;
  station_name: string;
  genre: { name: string };
  budget: { average: string };
  capacity: number;
  private_room: string;
  non_smoking: string;
  card: string;
  wifi: string;
  parking: string;
  child: string;
  photo: {
    pc: {
      l: string;
      m: string;
    };
  };
};

type SuccessResults = {
  results_available: number;
  results_returned: string; // 他の件数と違い、文字列で返ってくる
  results_start: number;
  shop: Shop[];
};

type ErrorResults = {
  error: { code: number; message: string }[];
};

type HotPepperResponse = {
  results: SuccessResults | ErrorResults;
};

// 失敗の種類は、利用者にできることで分けている
// - unavailable:   利用者には直せない（APIキーの設定ミスなど）
// - temporary:     時間をおけば直るかもしれない（通信の失敗、ホットペッパーの障害）
// - invalidParams: 検索条件を選び直せば直る
export type SearchErrorReason = "unavailable" | "temporary" | "invalidParams";

type Failure = { ok: false; reason: SearchErrorReason };

export type SearchResult =
  { ok: true; shops: Shop[]; total: number; totalPages: number } | Failure;

export type ShopResult = { ok: true; shop: Shop | null } | Failure;

export async function searchShops(
  lat: number,
  lng: number,
  range: number,
  page: number,
): Promise<SearchResult> {
  const result = await callApi({
    lat: String(lat),
    lng: String(lng),
    range: String(range),
    start: String((page - 1) * PER_PAGE + 1),
    count: String(PER_PAGE),
  });
  if (!result.ok) {
    return result;
  }

  return {
    ok: true,
    shops: result.results.shop,
    total: result.results.results_available,
    totalPages: Math.ceil(result.results.results_available / PER_PAGE),
  };
}

export async function getShopById(id: string): Promise<ShopResult> {
  const result = await callApi({ id });
  if (!result.ok) {
    return result;
  }

  // 存在しないIDのときは、エラーではなく0件で返ってくる
  return { ok: true, shop: result.results.shop[0] ?? null };
}

async function callApi(
  query: Record<string, string>,
): Promise<{ ok: true; results: SuccessResults } | Failure> {
  const apiKey = process.env.HOTPEPPER_API_KEY;
  if (!apiKey) {
    console.error("[hotpepper] HOTPEPPER_API_KEY が設定されていません");
    return { ok: false, reason: "unavailable" };
  }

  const params = new URLSearchParams({
    key: apiKey,
    format: "json",
    ...query,
  });

  // ネットワークに接続できないなど応答自体がない場合は fetch が throw し、
  // error.tsx で受け止める。try/catch で捕まえると、cacheComponents 有効時に
  // Next.js がプリレンダリングの中断に使う例外まで握りつぶしてしまうため
  const res = await fetch(`${API_URL}?${params}`);

  if (!res.ok) {
    console.error(`[hotpepper] 通信に失敗しました（HTTP ${res.status}）`);
    return { ok: false, reason: "temporary" };
  }

  // ホットペッパーはエラー時も HTTP 200 を返すため、results.error の有無で判定する
  const data: HotPepperResponse = await res.json();
  if ("error" in data.results) {
    const { code, message } = data.results.error[0];
    console.error(`[hotpepper] APIエラー（${code}）: ${message}`);
    return { ok: false, reason: toReason(code) };
  }

  return { ok: true, results: data.results };
}

// コードの意味はリファレンスの「エラー時のレスポンス」より
function toReason(code: number): SearchErrorReason {
  switch (code) {
    case 2000: // APIキーまたはIPアドレスの認証エラー
      return "unavailable";
    case 3000: // パラメータ不正エラー
      return "invalidParams";
    default: // 1000: サーバ障害エラー など
      return "temporary";
  }
}
