import { NextRequest, NextResponse } from "next/server";

// Endpoint para inicializar o cache manualmente
export async function POST(request: NextRequest) {
  try {
    console.log("Initializing cache with fresh cards...");

    // Chama o endpoint de refresh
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
      throw new Error(`Cache initialization failed: ${response.status}`);
    }

    const result = await response.json();

    return NextResponse.json({
      message: "Cache initialized successfully",
      ...result,
    });
  } catch (error) {
    console.error("Cache initialization failed:", error);
    return NextResponse.json(
      {
        error: "Failed to initialize cache",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
