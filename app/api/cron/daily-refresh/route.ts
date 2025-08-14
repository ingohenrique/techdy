import { NextRequest, NextResponse } from "next/server";
import { needsRefresh } from "@/lib/card-cache";

// Endpoint para auto-refresh diário
// Pode ser chamado por Vercel Cron ou external service
export async function GET(request: NextRequest) {
  try {
    // Verificar se realmente precisa de refresh
    if (!needsRefresh()) {
      return NextResponse.json({
        message: "Cache still fresh, no refresh needed",
        status: "skipped",
      });
    }

    // Chamar o endpoint de refresh
    const refreshUrl = `${
      process.env.VERCEL_URL || "http://localhost:3000"
    }/api/refresh-cards`;

    const response = await fetch(refreshUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Refresh failed: ${response.status}`);
    }

    const result = await response.json();

    return NextResponse.json({
      message: "Daily refresh completed successfully",
      status: "success",
      ...result,
    });
  } catch (error) {
    console.error("Daily refresh failed:", error);
    return NextResponse.json(
      {
        error: "Daily refresh failed",
        status: "error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
