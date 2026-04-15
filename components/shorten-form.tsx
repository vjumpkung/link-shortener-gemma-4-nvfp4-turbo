"use client";

import * as React from "react";
import { useActionState } from "react";
import { Copy, Check, Link as LinkIcon } from "lucide-react";
import { createLink, type ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";

export function ShortenForm() {
  const [state, formAction, isPending] = useActionState(createLink, {
    success: undefined,
    slug: undefined,
    error: undefined,
  });

  const [isCustomized, setIsCustomized] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!state.slug) return;
    const url = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/${state.slug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Input
            name="url"
            placeholder="https://your-long-url.com"
            required
            type="url"
            className="h-12 text-lg"
            onChange={() => {
              if (state.success) {
                // This is a bit tricky with useActionState since we can't easily reset it
                // but in a real app we'd probably use a separate state or a key to reset the component
              }
            }}
          />
          {state.error?.url && (
            <Alert variant="destructive" className="py-2 px-3 text-xs">
              {state.error.url[0]}
            </Alert>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <input 
              type="checkbox" 
              id="customize" 
              className="w-4 h-4 rounded border-gray-300 text-brand-foreground focus:ring-brand"
              onChange={(e) => setIsCustomized(e.target.checked)}
            />
            <label htmlFor="customize" className="text-sm text-muted-foreground cursor-pointer select-none">
              Customize slug (optional)
            </label>
          </div>

          {isCustomized && (
            <div className="space-y-2 transition-all">
              <Input
                name="slug"
                placeholder="my-custom-slug"
                className="h-10"
              />
              {state.error?.slug && (
                <Alert variant="destructive" className="py-2 px-3 text-xs">
                  {state.error.slug[0]}
                </Alert>
              )}
            </div>
          )}
        </div>

        <Button disabled={isPending} className="w-full h-12 text-lg font-semibold">
          {isPending ? "Shortening..." : "Shorten ↗"}
        </Button>
      </form>

      {state.success && state.slug && (
        <ResultCard slug={state.slug} onCopy={handleCopy} copied={copied} />
      )}
    </div>
  );
}

function ResultCard({ slug, onCopy, copied }: { slug: string; onCopy: () => void; copied: boolean }) {
  const url = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/${slug}`;

  return (
    <Card className="bg-surface border-brand/20 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <CardContent className="p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="p-2 bg-brand/10 rounded-full text-brand">
            <LinkIcon className="w-5 h-5" />
          </div>
          <div className="truncate font-medium text-lg">
            {url}
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onCopy} 
          className="whitespace-nowrap h-9 px-3 flex items-center gap-2"
        >
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </CardContent>
    </Card>
  );
}
