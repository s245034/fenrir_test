import "server-only";

const API_URL = "https://webservice.recruit.co.jp/hotpepper/gourmet/v1/";
const PER_PAGE = 10;

// ===== 型 =====

// お店1件分（今回使う項目だけ）
export type Shop = {
  id: string;
  name: string;
  access: string;
  address: string;
  open: string;
  photo: {
    pc: {
      l: string;
      m: string;
    };
  };
};

// 成功したときの results の中身
type SuccessResults = {
  results_available: number;
  results_returned: string;
  results_start: number;
  shop: Shop[];
};

// 失敗したときの results の中身
type ErrorResults = {
  error: { code: number; message: string }[];
};

// API のレスポンス全体
type HotPepperResponse = {
  results: SuccessResults | ErrorResults;
};

// 失敗の種類（利用者にできることで分ける）
// - unavailable:   利用者には直せない（APIキーの設定ミスなど）
// - temporary:     時間をおけば直るかもしれない（通信の失敗、ホットペッパーの障害）
// - invalidParams: 検索条件を選び直せば直る
export type SearchErrorReason = "unavailable" | "temporary" | "invalidParams";

// searchShops が画面に返すもの（成功か失敗のどちらか）
export type SearchResult =
  | { ok: true; shops: Shop[]; total: number; totalPages: number }
  | { ok: false; reason: SearchErrorReason };

// ===== 関数 =====

// 現在地の周辺のお店を検索する
export async function searchShops(
  lat: number,
  lng: number,
  range: number,
  page: number,
): Promise<SearchResult> {
  const apiKey = process.env.HOTPEPPER_API_KEY;
  if (!apiKey) {
    console.error("[hotpepper] HOTPEPPER_API_KEY が設定されていません");
    return { ok: false, reason: "unavailable" };
  }

  const params = new URLSearchParams({
    key: apiKey,
    lat: String(lat),
    lng: String(lng),
    range: String(range),
    start: String((page - 1) * PER_PAGE + 1),
    count: String(PER_PAGE),
    format: "json",
  });

  // ネットにつながらないなど、返事そのものが来なかったときは
  // fetch が throw し、app/shops/error.tsx が表示される
  const res = await fetch(`${API_URL}?${params}`);

  if (!res.ok) {
    console.error(`[hotpepper] 通信に失敗しました（HTTP ${res.status}）`);
    return { ok: false, reason: "temporary" };
  }

  const data: HotPepperResponse = await res.json();
  if ("error" in data.results) {
    const { code, message } = data.results.error[0];
    console.error(`[hotpepper] APIエラー（${code}）: ${message}`);
    return { ok: false, reason: toReason(code) };
  }

  return {
    ok: true,
    shops: data.results.shop,
    total: data.results.results_available,
    totalPages: Math.ceil(data.results.results_available / PER_PAGE),
  };
}

// ホットペッパーのエラーコードを、失敗の種類に変える
// （コードの意味はリファレンスの「エラー時のレスポンス」より）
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
