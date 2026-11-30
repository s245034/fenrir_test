// [検索結果画面] の URL を作る
// 例: /shops?lat=35.681&lng=139.767&range=3&page=2
export function shopsUrl(
  lat: number,
  lng: number,
  range: number,
  page: number,
): string {
  const params = new URLSearchParams({
    lat: String(lat),
    lng: String(lng),
    range: String(range),
    page: String(page),
  });
  return `/shops?${params}`;
}
