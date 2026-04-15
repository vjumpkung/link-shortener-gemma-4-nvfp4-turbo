# 🚀 Anonymous Link Shortener

A lightweight, high-performance URL shortening service designed for speed and anonymity.

## 🎯 Core Value
Instant URL shortening without the need for authentication, focusing on minimal redirect latency (< 100ms).

## 🛠️ Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Database:** PostgreSQL via Prisma (optimized with `@prisma/adapter-pg`)
- **Styling:** Tailwind CSS v4
- **UI Components:** shadcn/ui
- **Validation:** Zod

## 📂 Project Structure
- `app/page.tsx`: Landing page with the URL shortening form.
- `app/actions.ts`: Server actions for secure link creation.
- `app/[slug]/route.ts`: Optimized redirection handler (The "Hot Path").
- `lib/prisma.ts`: Prisma client singleton.
- `lib/validations.ts`: Centralized Zod schemas for input validation.
- `prisma/schema.prisma`: Database schema definition.

## 🚀 Getting Started

### Prerequisites
- Node.js (Latest LTS)
- PostgreSQL database

### Installation
1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd link-shortener
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env` file in the root directory and add your database connection string:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
   ```

4. Initialize the database:
   ```bash
   npx prisma migrate dev
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## 🛠️ Development & Maintenance

### Database Changes
When modifying the schema in `prisma/schema.prisma`, always run:
```bash
npx prisma generate
npx prisma migrate dev
```

### Performance Guidelines
To maintain the < 100ms redirect target:
- Avoid blocking database calls before `NextResponse.redirect` in `app/[slug]/route.ts`.
- Use the `after()` helper for non-critical tasks like analytics or click counting.

## 📜 License
MIT
