# 🤖 Agents Configuration - Link Shortener

This project is designed to be managed and extended by AI agents. Below is the operational context and guidelines for agents interacting with this codebase.

## 🎯 Project Intent
A lightweight, anonymous URL shortening service. 
- **Core Value:** Instant shortening without authentication.
- **Key Metric:** Redirect latency < 100ms.

## 🛠️ Tech Stack Details
- **Framework:** Next.js 16 (App Router)
- **Runtime:** Node.js (Standard Serverless)
- **Database:** PostgreSQL via Prisma
- **Styling:** Tailwind CSS v4 (CSS-first configuration)
- **UI:** shadcn/ui (custom primitives)

## 📂 Architecture Map
- `app/page.tsx`: Entry point. Contains the shortening form logic.
- `app/actions.ts`: Server actions for creating links (Zod validated).
- `app/[slug]/route.ts`: The "Hot Path". Handles redirection and click tracking.
- `lib/prisma.ts`: Prisma client singleton using `@prisma/adapter-pg` for optimized connections.
- `lib/validations.ts`: Centralized Zod schemas for URL and Slug validation.

## 🚦 Agent Guidelines

### 1. Modifying the "Hot Path" (`/[slug]`)
Any changes to the redirect handler must prioritize latency. 
- Avoid adding heavy middleware or blocking database calls before the `NextResponse.redirect`.
- Use `after()` for non-critical side effects (like analytics/click counting).

### 2. Adding New Features
When extending the app:
- **Validation First:** Always add new inputs to `lib/validations.ts` before implementing the logic.
- **UI Consistency:** Use the existing `components/ui` primitives. Do not add new CSS files; use Tailwind v4 `@theme` variables in `app/globals.css`.
- **Server Actions:** Prefer Server Actions over API routes for internal UI interactions.

### 3. Database Changes
- All schema changes must happen in `prisma/schema.prisma`.
- Always run `npx prisma generate` and `npx prisma migrate dev` after schema modifications.

## ⚠️ Known Constraints
- **No Auth:** The system is intentionally designed without authentication. Do not implement user accounts unless specifically requested.
- **Prisma Client:** The project uses the `PrismaPg` adapter. If changing the database provider, this adapter must be updated.

## 🚀 Quick Commands for Agents
- **Build Check:** `npm run build`
- **Schema Update:** `npx prisma migrate dev`
- **Start Dev:** `npm run dev`
