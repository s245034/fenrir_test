import Link from "next/link";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b bg-white">
      <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
        <Link href="/" className="text-lg font-bold">
          ちかめし
        </Link>
      </div>
    </header>
  );
}
