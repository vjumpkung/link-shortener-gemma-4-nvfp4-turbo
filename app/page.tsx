import { ShortenForm } from "@/components/shorten-form";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface">
      <div className="w-full max-w-md text-center space-y-2 mb-12">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          🔗 Link Shortener
        </h1>
        <p className="text-muted-foreground text-lg">
          Paste your URL and get a link instantly.
        </p>
      </div>

      <ShortenForm />
      
      <footer className="mt-24 text-sm text-muted-foreground">
        © {new Date().getFullYear()} Shortly — Fast and Simple
      </footer>
    </main>
  );
}
