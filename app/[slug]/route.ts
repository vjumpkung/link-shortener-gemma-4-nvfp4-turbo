import { after } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Removed: export const runtime = "edge"; 
// This allows the route to run on the Node.js runtime, compatible with Prisma Client.

export async function GET(
  req: Request, 
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  
  try {
    const link = await prisma.link.findUnique({ 
      where: { slug } 
    });

    if (!link) {
      return NextResponse.redirect(new URL("/not-found", req.url));
    }

    after(async () => {
      await prisma.link.update({
        where: { id: link.id },
        data: { clicks: { increment: 1 } }
      });
    });

    return NextResponse.redirect(link.originalUrl, { status: 301 });
  } catch (e) {
    console.error("Redirect error:", e);
    return NextResponse.redirect(new URL("/not-found", req.url));
  }
}
