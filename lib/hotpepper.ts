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

// searchShops が画面に返すもの
export type SearchResult = {
  shops: Shop[];
  total: number;
  totalPages: number;
};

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
    throw new Error("HOTPEPPER_API_KEY が設定されていません");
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

  const res = await fetch(`${API_URL}?${params}`);
  if (!res.ok) {
    throw new Error(`通信に失敗しました（HTTP ${res.status}）`);
  }

  const data: HotPepperResponse = await res.json();
  if ("error" in data.results) {
    throw new Error(data.results.error[0].message);
  }

  return {
    shops: data.results.shop,
    total: data.results.results_available,
    totalPages: Math.ceil(data.results.results_available / PER_PAGE),
  };
}
