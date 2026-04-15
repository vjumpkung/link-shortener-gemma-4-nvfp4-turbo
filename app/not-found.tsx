import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validations";

export default async function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface text-center">
      <div className="space-y-4">
        <h1 className="text-6xl font-bold">404</h1>
        <h2 className="text-2xl font-semibold">Link Not Found</h2>
        <p className="text-muted-foreground">
          The link you are looking for doesn't exist or has been removed.
        </p>
        <a 
          href="/" 
          className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-brand rounded-md hover:bg-brand/90 transition-colors"
        >
          Go back home
        </a>
      </div>
    </main>
  );
}
