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
