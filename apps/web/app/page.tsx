import { UploadCard } from "@/components/UploadCard";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl">
        <header className="mb-10 text-center">
          <h1 className="text-6xl font-black tracking-tight text-ink">
            RECOURSE
          </h1>
          <p className="mt-3 text-base text-ink-muted">
            Past, present, and what-if branches of any legal document.
          </p>
        </header>
        <UploadCard />
      </div>
    </main>
  );
}
