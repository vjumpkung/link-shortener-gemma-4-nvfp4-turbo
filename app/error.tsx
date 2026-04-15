"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-surface text-center space-y-6">
      <h1 className="text-4xl font-bold">Something went wrong!</h1>
      <p className="text-muted-foreground max-w-md">
        {error.message || "An unexpected error occurred while processing your request."}
      </p>
      <button
        onClick={() => reset()}
        className="px-6 py-3 text-sm font-medium text-white bg-brand rounded-md hover:bg-brand/90 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
