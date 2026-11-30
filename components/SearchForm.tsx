"use client";

import Form from "next/form";
import { useState } from "react";

type Position = {
  lat: number;
  lng: number;
};

// ホットペッパーの range は距離ではなく 1〜5 のコードで指定する
const RANGE_OPTIONS = [
  { value: 1, label: "300m" },
  { value: 2, label: "500m" },
  { value: 3, label: "1km" },
  { value: 4, label: "2km" },
  { value: 5, label: "3km" },
];

export default function SearchForm() {
  const [position, setPosition] = useState<Position | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ページを開いた瞬間に位置情報の許可を求めると利用者が戸惑うため、ボタン操作で取得する
  function handleLocate() {
    if (!navigator.geolocation) {
      setError("お使いのブラウザは位置情報に対応していません");
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setIsLocating(false);
      },
      (err) => {
        setError(toErrorMessage(err));
        setIsLocating(false);
      },
      { timeout: 10000 },
    );
  }

  return (
    <Form action="/shops" className="flex flex-col gap-4">
      <button
        type="button"
        onClick={handleLocate}
        disabled={isLocating}
        className="min-h-12 w-full rounded border font-bold disabled:opacity-50"
      >
        {isLocating ? "取得中…" : "現在地を取得"}
      </button>

      {position && <p>現在地：取得済み ✓</p>}
      {error && <p className="text-red-600">{error}</p>}

      <label className="flex flex-col gap-1">
        検索半径
        <select
          name="range"
          defaultValue={3}
          className="min-h-12 w-full rounded border px-2"
        >
          {RANGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {position && (
        <>
          <input type="hidden" name="lat" value={position.lat} />
          <input type="hidden" name="lng" value={position.lng} />
        </>
      )}

      <button
        type="submit"
        disabled={!position}
        className="min-h-12 w-full rounded border font-bold disabled:opacity-50"
      >
        検索する
      </button>
      <p className="text-sm text-gray-600">
        検索結果は現在地から近い順に表示されます
      </p>
    </Form>
  );
}

function toErrorMessage(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "位置情報の利用が許可されていません";
    case err.TIMEOUT:
      return "時間内に現在地を取得できませんでした";
    default:
      return "現在地を取得できませんでした";
  }
}
