import { NextRequest, NextResponse } from "next/server";
import {
  getAvailableCard,
  needsRefresh,
  getCacheStats,
} from "@/lib/card-cache";

export async function POST(request: NextRequest) {
  try {
    // Check if cache needs refresh (auto-refresh suggestion)
    if (needsRefresh()) {
      console.log("Cache needs refresh - consider calling /api/refresh-cards");
    }

    // Get card from cache
    const cachedCard = getAvailableCard();

    if (cachedCard) {
      return NextResponse.json({
        title: cachedCard.title,
        subtitle: cachedCard.subtitle,
        question: cachedCard.question,
        answer: cachedCard.answer,
        icon: cachedCard.icon,
      });
    }

    // Fallback if no cache available
    const fallbackTopics = [
      {
        title: "NEXT.JS 15",
        subtitle: "Turbopack",
        question: "Vantagens do Turbopack sobre Webpack?",
        answer:
          "10x mais rápido, hot reload instantâneo, otimizado para desenvolvimento moderno.",
        icon: "code",
      },
      {
        title: "REACT 19",
        subtitle: "Server Actions",
        question: "Como funcionam Server Actions?",
        answer:
          "Executam no servidor, eliminam boilerplate de API, integração nativa com forms.",
        icon: "layers",
      },
      {
        title: "TYPESCRIPT 5.5",
        subtitle: "Inferred Type Predicates",
        question: "O que são Inferred Type Predicates?",
        answer:
          "TypeScript infere automaticamente type guards, reduzindo código boilerplate.",
        icon: "cpu",
      },
    ];

    const randomTopic =
      fallbackTopics[Math.floor(Math.random() * fallbackTopics.length)];
    return NextResponse.json(randomTopic);
  } catch (error) {
    console.error("Error getting card:", error);
    return NextResponse.json(
      { error: "Failed to get card content" },
      { status: 500 }
    );
  }
}

// GET endpoint para stats do cache
export async function GET() {
  const stats = getCacheStats();
  return NextResponse.json(stats);
}
