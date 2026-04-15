# 🔗 Link Shortener — Spec-Driven Requirements

> **Stack:** Next.js 16 (App Router) · Tailwind CSS v4 · shadcn/ui · TypeScript
> **Scope:** Anonymous, no auth — paste a URL, get a short link.

---

## 1. Project Overview

A lightweight, no-login URL shortening service. Any visitor pastes a long URL, gets a short link instantly, and can share it. No accounts, no dashboards, no sessions.

---

## 2. Goals & Non-Goals

### Goals
- Shorten arbitrary URLs into compact, shareable links
- Optionally allow a custom slug
- Redirect short links to original URLs with low latency
- Track click count per link (anonymous, server-side only)

### Non-Goals
- User accounts / authentication
- Personal link dashboards
- Analytics pages
- Link editing or deletion
- Bulk import/export
- Custom domain support
- QR code generation

---

## 3. Tech Stack

| Layer         | Choice              | Notes                                          |
| ------------- | ------------------- | ---------------------------------------------- |
| Framework     | **Next.js 16**      | App Router, Server Actions, Turbopack (stable) |
| Language      | TypeScript          | Strict mode enabled                            |
| Styling       | **Tailwind CSS v4** | CSS-first config — no `tailwind.config.js`     |
| UI Components | shadcn/ui           | `npx shadcn@latest init`                       |
| ORM           | Prisma              | Schema-first                                   |
| Database      | PostgreSQL          | Via Supabase or Railway                        |
| Deployment    | Vercel              | Edge-compatible redirects                      |
| Short ID      | `nanoid`            | 7-char slugs by default                        |
| Validation    | Zod                 | Server + client side                           |

---

## 4. Project Scaffold

### Installation

```bash
npx create-next-app@latest link-shortener \
  --typescript \
  --app \
  --turbopack \
  --no-tailwind

cd link-shortener

npm install tailwindcss @tailwindcss/postcss prisma @prisma/client nanoid zod

npx shadcn@latest init
npx prisma init
```

### `postcss.config.mjs`

```js
export default {
  plugins: {
    "@tailwindcss/postcss": {}
  }
};
```

### `app/globals.css`

```css
@import "tailwindcss";

@theme {
  --color-brand:            oklch(55% 0.22 260);
  --color-brand-foreground: oklch(98% 0.01 260);
  --color-surface:          oklch(98% 0.005 260);
  --color-muted:            oklch(94% 0.01 260);

  --font-sans: "Geist", sans-serif;
  --font-mono: "Geist Mono", monospace;

  --radius-card: 0.75rem;
  --radius-btn:  0.5rem;
}
```

### `next.config.ts`

```ts
import type { NextConfig } from "next";

const config: NextConfig = {};

export default config;
```

---

## 5. File & Folder Structure

```
/
├── app/
│   ├── [slug]/
│   │   └── route.ts          ← redirect handler (uses after())
│   ├── api/
│   │   └── links/
│   │       └── route.ts      ← POST /api/links
│   ├── not-found.tsx
│   ├── error.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              ← landing page with shorten form
├── components/
│   ├── ui/                   ← shadcn auto-generated
│   ├── shorten-form.tsx      ← main form component
│   └── result-card.tsx       ← displays the shortened URL
├── lib/
│   ├── prisma.ts
│   ├── validations.ts        ← Zod schemas
│   └── utils.ts
├── prisma/
│   └── schema.prisma
├── next.config.ts
├── postcss.config.mjs
└── .env.local
```

---

## 6. Database Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Link {
  id          String   @id @default(cuid())
  slug        String   @unique
  originalUrl String
  clicks      Int      @default(0)
  createdAt   DateTime @default(now())
}
```

```bash
npx prisma migrate dev --name init
```

---

## 7. Feature Specifications

### 7.1 Landing Page (`/`)

**Purpose:** Paste a URL, get a short link. That's it.

**UI Components:**
- `Input` (shadcn) — URL input
- `Input` (shadcn) — Optional custom slug (hidden by default, revealed via "Customize" toggle)
- `Button` (shadcn) — "Shorten" CTA
- `Alert` (shadcn) — Inline error messages
- `ResultCard` (custom) — Displays the short link with a copy button

**Layout:**
```
┌─────────────────────────────────────┐
│          🔗 Link Shortener          │
│   Paste your URL and get a link     │
│                                     │
│  [ https://your-long-url.com     ]  │
│  [ + Customize slug (optional)   ]  │
│                                     │
│           [ Shorten ↗ ]             │
│                                     │
│  ┌─ Result ──────────────────────┐  │
│  │  https://short.ly/abc1234     │  │
│  │                  [ Copy ✓ ]   │  │
│  └───────────────────────────────┘  │
└─────────────────────────────────────┘
```

**Behavior:**
- Form submits via React 19 `useActionState` calling a Server Action
- On success → result card appears below form (no page reload)
- On error → inline error shown inside `Alert`
- Copy button copies the short URL and shows a ✓ checkmark for 2 seconds
- "Customize slug" toggle reveals the slug `Input` field
- Previous result is cleared when the user starts typing a new URL

**Server Action:**
```ts
// app/actions.ts
"use server";

import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validations";

export async function createLink(prevState: ActionState, formData: FormData) {
  const parsed = createLinkSchema.safeParse({
    url:  formData.get("url"),
    slug: formData.get("slug") || undefined
  });

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors };
  }

  const { url, slug } = parsed.data;
  const finalSlug = slug ?? nanoid(7);

  // Check slug uniqueness
  const existing = await prisma.link.findUnique({ where: { slug: finalSlug } });
  if (existing) return { error: { slug: ["That slug is already taken"] } };

  const link = await prisma.link.create({
    data: { slug: finalSlug, originalUrl: url }
  });

  return { success: true, slug: link.slug };
}
```

**Acceptance Criteria:**
- [ ] Submitting an empty URL shows "Please enter a valid URL"
- [ ] Invalid URL format (no protocol) shows validation error
- [ ] Duplicate custom slug shows "That slug is already taken"
- [ ] Auto-generated slug never collides (nanoid entropy)
- [ ] Result card appears without page reload
- [ ] Copy button copies the full short URL to clipboard
- [ ] Copy button shows ✓ icon for 2 seconds, then resets
- [ ] Form is fully keyboard accessible

---

### 7.2 Redirect Handler (`/[slug]`)

**Purpose:** Resolve slug → original URL and redirect the visitor.

**Implementation:** `app/[slug]/route.ts`

```ts
import { after } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "edge";

export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const link = await prisma.link.findUnique({ where: { slug: params.slug } });

  if (!link) {
    return NextResponse.redirect(new URL("/not-found", req.url));
  }

  // Increment click count after response is sent — no latency impact
  after(async () => {
    await prisma.link.update({
      where: { id: link.id },
      data:  { clicks: { increment: 1 } }
    });
  });

  return NextResponse.redirect(link.originalUrl, { status: 301 });
}
```

**Behavior:**
- 301 permanent redirect for known slugs
- Redirects to `/not-found` for unknown slugs
- Click count incremented asynchronously via `after()` — does not block redirect

**Acceptance Criteria:**
- [ ] Valid slug redirects in < 100ms
- [ ] Click count increments on each visit
- [ ] Unknown slug shows the `not-found` page
- [ ] Route runs on Edge Runtime for lowest latency

---

### 7.3 `POST /api/links`

> The Server Action in §7.1 is the primary path. This REST endpoint exists for programmatic / curl usage.

```
Endpoint: POST /api/links
Request:  { url: string, slug?: string }
Response: { slug: string, shortUrl: string, originalUrl: string } | { error: string }
Status:   201 Created | 400 Bad Request | 409 Conflict
Auth:     None
```

```ts
// app/api/links/route.ts
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";
import { createLinkSchema } from "@/lib/validations";

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = createLinkSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { url, slug } = parsed.data;
  const finalSlug = slug ?? nanoid(7);

  const existing = await prisma.link.findUnique({ where: { slug: finalSlug } });
  if (existing) {
    return NextResponse.json({ error: "Slug already taken" }, { status: 409 });
  }

  const link = await prisma.link.create({
    data: { slug: finalSlug, originalUrl: url }
  });

  const base = process.env.NEXT_PUBLIC_BASE_URL;
  return NextResponse.json(
    { slug: link.slug, shortUrl: `${base}/${link.slug}`, originalUrl: link.originalUrl },
    { status: 201 }
  );
}
```

---

## 8. Validation (Zod)

```ts
// lib/validations.ts
import { z } from "zod";

export const createLinkSchema = z.object({
  url: z
    .string()
    .min(1, "URL is required")
    .url("Please enter a valid URL (include https://)"),
  slug: z
    .string()
    .regex(/^[a-zA-Z0-9-_]{3,20}$/, "Slug must be 3–20 chars: letters, numbers, - or _")
    .optional()
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
```

---

## 9. shadcn/ui Components

```bash
npx shadcn@latest add button input card badge alert
```

That's the full component list — no auth dialogs, no data tables, no dropdowns.

---

## 10. Environment Variables

```env
# .env.local

DATABASE_URL="postgresql://..."
NEXT_PUBLIC_BASE_URL="http://localhost:3000"
```

Only two variables needed — no auth secrets.

---

## 11. Non-Functional Requirements

| Requirement       | Target                                                |
| ----------------- | ----------------------------------------------------- |
| Redirect latency  | < 100ms (Edge Runtime)                                |
| Build tool        | Turbopack (Next.js 16 default)                        |
| Lighthouse score  | ≥ 90 (Performance, Accessibility)                     |
| Mobile responsive | All breakpoints (sm → 2xl)                            |
| WCAG compliance   | Level AA                                              |
| Rate limiting     | 20 link creations / IP / hour (middleware or Upstash) |

---

## 12. Rate Limiting (Optional but Recommended)

To prevent abuse without auth, apply IP-based rate limiting via `middleware.ts` using Upstash Ratelimit:

```bash
npm install @upstash/ratelimit @upstash/redis
```

```ts
// middleware.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(20, "1 h")
});

export async function middleware(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "anonymous";
  const { success } = await ratelimit.limit(ip);
  if (!success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/api/links"]
};
```

---

## 13. Implementation Phases

### Phase 1 — Core (Day 1–2)
- [ ] Scaffold with `create-next-app` (Next.js 16, Turbopack, TypeScript)
- [ ] Configure Tailwind v4 (`postcss.config.mjs`, `globals.css` with `@import` + `@theme`)
- [ ] Init shadcn (`npx shadcn@latest init`)
- [ ] Prisma schema (`Link` model only) + DB migration
- [ ] `createLink` Server Action with `nanoid` + Zod validation
- [ ] Landing page: `ShortenForm` + `ResultCard` components

### Phase 2 — Redirect & API (Day 3)
- [ ] `GET /[slug]` redirect handler (Edge Runtime + `after()`)
- [ ] `POST /api/links` REST endpoint
- [ ] `not-found.tsx` page for unknown slugs
- [ ] `error.tsx` global error boundary

### Phase 3 — Polish (Day 4–5)
- [ ] Rate limiting via Upstash or middleware
- [ ] Mobile responsive QA
- [ ] Lighthouse audit (target ≥ 90)
- [ ] Deploy to Vercel

---

## 14. Open Questions

| #   | Question                                                   | Owner       | Status |
| --- | ---------------------------------------------------------- | ----------- | ------ |
| 1   | Should auto-generated links expire after N days?           | Product     | Open   |
| 2   | Reserved slug blocklist needed (`api`, `not-found`, etc.)? | Engineering | Open   |
| 3   | Allow `http://` or enforce `https://` only?                | Product     | Open   |
| 4   | Show click count on the result card?                       | Product     | Open   |