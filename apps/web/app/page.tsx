import { UploadCard } from "@/components/UploadCard";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">Recourse</h1>
          <p className="mt-2 text-sm text-ink-muted">
            Explore past, present, and what-if branches of any legal document.
          </p>
        </header>
        <UploadCard />
      </div>
    </main>
  );
}
