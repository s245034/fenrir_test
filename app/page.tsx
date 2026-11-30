import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <main className="p-4">
      <h1 className="mb-4 text-xl font-bold">近くのお店を探す</h1>
      <SearchForm />
    </main>
  );
}
