import { NextResponse } from "next/server";

export async function GET() {
  const startedAt = Date.now();
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return NextResponse.json(
      {
        ok: false,
        app: "ok",
        database: {
          ok: false,
          error: "DATABASE_URL is not configured.",
        },
      },
      { status: 503 },
    );
  }

  try {
    const { prisma } = await import("@/lib/prisma");

    await prisma.$queryRaw`SELECT 1`;

    return NextResponse.json({
      ok: true,
      app: "ok",
      database: {
        ok: true,
        latencyMs: Date.now() - startedAt,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        app: "ok",
        database: {
          ok: false,
          error:
            error instanceof Error
              ? error.message
              : "Database health check failed.",
        },
      },
      { status: 503 },
    );
  }
}
