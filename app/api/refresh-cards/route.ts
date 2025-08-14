import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { updateCache } from "@/lib/card-cache";

let openai: OpenAI | null = null;

// Only initialize OpenAI if API key is available
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

const PROGRAMMING_ICONS = ["database", "layers", "cpu", "gitBranch", "code"];

const BATCH_PROMPT = `Você é um especialista em programação e tecnologia, focado em tendências de 2024.

Gere exatamente 30 cards educativos únicos sobre programação/tecnologia, priorizando:

TÓPICOS 2024+:
- Next.js 15, React Server Components, Turbopack
- Bun 1.0+, Deno 2.0, Node.js 22
- TypeScript 5.5+, Rust para web, WebAssembly
- Edge Computing, Cloudflare Workers, Vercel Edge
- AI Coding (GitHub Copilot, Cursor, v0)
- Modern CSS (Container Queries, CSS Nesting)
- Performance (Core Web Vitals, INP)
- Security (Zero Trust, OWASP 2024)

Retorne APENAS um JSON array válido:
[
  {
    "title": "CATEGORIA EM MAIÚSCULA",
    "subtitle": "Tópico específico e atual",
    "question": "Pergunta prática e relevante para 2024?",
    "answer": "Resposta técnica concisa, máximo 120 caracteres, focada em quando/como usar"
  }
]

IMPORTANTE:
- Todos os 30 cards devem ser únicos
- Foque em tecnologias e práticas de 2024
- Seja específico e técnico
- Varie as categorias e níveis`;

const FALLBACK_CARDS = [
  {
    title: "NEXT.JS 15",
    subtitle: "Server Components",
    question: "Como funcionam os Server Components?",
    answer:
      "Renderizam no servidor, reduzem bundle JS, permitem acesso direto a dados sem APIs.",
  },
  {
    title: "TYPESCRIPT 5.5",
    subtitle: "Template Literal Types",
    question: "Para que servem Template Literal Types?",
    answer:
      "Criam tipos dinâmicos baseados em strings, úteis para APIs type-safe e validação.",
  },
  {
    title: "BUN RUNTIME",
    subtitle: "JavaScript Runtime",
    question: "Vantagens do Bun sobre Node.js?",
    answer:
      "3x mais rápido, built-in bundler, test runner nativo, compatibilidade Node.js.",
  },
  {
    title: "EDGE COMPUTING",
    subtitle: "Cloudflare Workers",
    question: "Quando usar Edge Computing?",
    answer:
      "APIs globais de baixa latência, personalização por região, cache inteligente.",
  },
  {
    title: "CORE WEB VITALS",
    subtitle: "Interaction to Next Paint",
    question: "O que é INP (Interaction to Next Paint)?",
    answer:
      "Nova métrica que mede responsividade da UI, substitui FID em 2024.",
  },
  {
    title: "REACT 19",
    subtitle: "React Compiler",
    question: "O que faz o React Compiler?",
    answer:
      "Otimiza automaticamente componentes, elimina re-renders desnecessários.",
  },
  {
    title: "ASTRO 4.0",
    subtitle: "Islands Architecture",
    question: "Como funciona a Islands Architecture?",
    answer:
      "Hidrata apenas componentes interativos, mantém resto como HTML estático.",
  },
  {
    title: "VITE 5.0",
    subtitle: "Build Tool",
    question: "Por que Vite é mais rápido que Webpack?",
    answer: "Usa ESM nativo em dev, bundling otimizado com Rollup em produção.",
  },
  {
    title: "TAILWIND CSS",
    subtitle: "Container Queries",
    question: "Como usar Container Queries no Tailwind?",
    answer:
      "Classes @container e variantes de tamanho responsivas baseadas no pai.",
  },
  {
    title: "SUPABASE",
    subtitle: "Real-time Database",
    question: "Vantagens do Supabase sobre Firebase?",
    answer:
      "PostgreSQL completo, APIs REST/GraphQL auto-geradas, menor vendor lock-in.",
  },
  {
    title: "PRISMA 5",
    subtitle: "ORM TypeScript",
    question: "Benefícios do Prisma vs SQL puro?",
    answer:
      "Type-safety, migrations automáticas, query builder intuitivo, introspection.",
  },
  {
    title: "DOCKER",
    subtitle: "Multi-stage Builds",
    question: "Por que usar multi-stage builds?",
    answer:
      "Reduz tamanho da imagem, separa deps de build e runtime, mais seguro.",
  },
  {
    title: "KUBERNETES",
    subtitle: "Horizontal Pod Autoscaler",
    question: "Como funciona o HPA?",
    answer:
      "Escala pods baseado em CPU/memória, métricas customizadas ou carga externa.",
  },
  {
    title: "GITHUB ACTIONS",
    subtitle: "Matrix Strategy",
    question: "Para que serve matrix strategy?",
    answer:
      "Testa múltiplas versões/ambientes em paralelo, reduz tempo de CI/CD.",
  },
  {
    title: "RUST",
    subtitle: "WebAssembly",
    question: "Quando usar Rust para WASM?",
    answer:
      "Processamento pesado no browser, bibliotecas high-performance, gaming web.",
  },
  {
    title: "GO",
    subtitle: "Goroutines",
    question: "Diferença entre goroutines e threads?",
    answer:
      "Mais leves (2KB vs 2MB), multiplexadas em threads OS, scheduler interno.",
  },
  {
    title: "DENO 2.0",
    subtitle: "Built-in Tools",
    question: "Vantagens do Deno sobre Node.js?",
    answer:
      "Segurança por padrão, TypeScript nativo, ferramentas built-in, APIs modernas.",
  },
  {
    title: "CLOUDFLARE",
    subtitle: "D1 Database",
    question: "O que é Cloudflare D1?",
    answer:
      "SQLite distribuído globalmente, latência ultra-baixa, integração com Workers.",
  },
  {
    title: "VERCEL",
    subtitle: "Edge Functions",
    question: "Diferença entre Edge e Serverless Functions?",
    answer:
      "Edge roda mais próximo do usuário, menor latência, runtime limitado.",
  },
  {
    title: "PNPM",
    subtitle: "Package Manager",
    question: "Por que pnpm é mais eficiente?",
    answer:
      "Hard links para deps compartilhadas, store central, installs mais rápidas.",
  },
  {
    title: "ESLINT 9",
    subtitle: "Flat Config",
    question: "O que mudou no ESLint 9?",
    answer: "Configuração flat (JS), melhor performance, APIs simplificadas.",
  },
  {
    title: "VITEST",
    subtitle: "Test Framework",
    question: "Vantagens do Vitest sobre Jest?",
    answer: "Vite nativo, ESM support, HMR para testes, configuração zero.",
  },
  {
    title: "PLAYWRIGHT",
    subtitle: "E2E Testing",
    question: "Por que escolher Playwright?",
    answer:
      "Multi-browser, auto-wait, parallelização, debugging visual excelente.",
  },
  {
    title: "TURBOREPO",
    subtitle: "Monorepo Tool",
    question: "Como Turborepo otimiza builds?",
    answer:
      "Cache inteligente, builds incrementais, paralelização automática, remote cache.",
  },
  {
    title: "BIOME",
    subtitle: "Toolchain",
    question: "O que é Biome?",
    answer:
      "Linter + formatter em Rust, substituto do ESLint/Prettier, muito mais rápido.",
  },
  {
    title: "HTMX",
    subtitle: "HTML Extensions",
    question: "Filosofia do HTMX?",
    answer:
      "Hipermídia como engine de estado, menos JavaScript, mais simplicidade.",
  },
  {
    title: "QWIK",
    subtitle: "Resumability",
    question: "O que é resumability no Qwik?",
    answer:
      "Estado preservado no HTML, hidratação instantânea, lazy loading extremo.",
  },
  {
    title: "SOLID.JS",
    subtitle: "Fine-grained Reactivity",
    question: "Como SolidJS é diferente do React?",
    answer:
      "Reatividade granular, sem Virtual DOM, performance superior, sintaxe JSX.",
  },
  {
    title: "SVELTE 5",
    subtitle: "Runes",
    question: "O que são runes no Svelte 5?",
    answer:
      "Nova API de reatividade, substituem stores, melhor TypeScript, menos mágica.",
  },
  {
    title: "WEBGPU",
    subtitle: "Graphics API",
    question: "Vantagens do WebGPU sobre WebGL?",
    answer:
      "Acesso direto à GPU moderna, compute shaders, melhor performance, APIs modernas.",
  },
];

async function generateBatchCards(): Promise<any[]> {
  if (!openai) {
    // Return fallback with 30 unique cards
    return FALLBACK_CARDS.map((card) => ({
      ...card,
      icon: PROGRAMMING_ICONS[
        Math.floor(Math.random() * PROGRAMMING_ICONS.length)
      ],
    }));
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Mais barato que gpt-4, melhor que 3.5-turbo
      messages: [
        {
          role: "user",
          content: BATCH_PROMPT,
        },
      ],
      max_tokens: 4000,
      temperature: 0.8,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content generated");
    }

    let cards: any[];
    try {
      cards = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse batch response:", content);
      throw new Error("Invalid JSON response");
    }

    // Validate and add icons
    const validCards = cards
      .filter(
        (card) => card.title && card.subtitle && card.question && card.answer
      )
      .slice(0, 30) // Ensure exactly 30 cards
      .map((card) => ({
        ...card,
        icon: PROGRAMMING_ICONS[
          Math.floor(Math.random() * PROGRAMMING_ICONS.length)
        ],
      }));

    if (validCards.length < 20) {
      throw new Error("Insufficient valid cards generated");
    }

    return validCards;
  } catch (error: any) {
    // Log specific error details
    if (error?.code === "insufficient_quota" || error?.status === 429) {
      console.error("OpenAI quota exceeded. Using fallback cards.");
    } else {
      console.error("Error generating batch cards:", error);
    }

    // Return fallback on error
    return FALLBACK_CARDS.map((card) => ({
      ...card,
      icon: PROGRAMMING_ICONS[
        Math.floor(Math.random() * PROGRAMMING_ICONS.length)
      ],
    }));
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("Generating batch of 30 cards...");
    const cards = await generateBatchCards();

    // Update the in-memory cache
    updateCache(cards);

    return NextResponse.json({
      success: true,
      count: cards.length,
      message: `Generated ${cards.length} new cards`,
    });
  } catch (error) {
    console.error("Error in batch refresh:", error);
    return NextResponse.json(
      { error: "Failed to refresh cards" },
      { status: 500 }
    );
  }
}
