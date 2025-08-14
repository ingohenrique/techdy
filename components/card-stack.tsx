"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Code,
  Database,
  Layers,
  Cpu,
  GitBranch,
} from "lucide-react";

import type { JSX } from "react/jsx-runtime";

interface CardData {
  id: number;
  title: string;
  subtitle: string;
  question: string;
  answer: string;
  icon: string;
  colors: {
    primary: string;
    secondary: string;
    text: string;
    shadow: string;
  };
}

const initialCards: CardData[] = [
  {
    id: 1,
    title: "ESTRUTURAS DE DADOS",
    subtitle: "Arrays vs Listas Ligadas",
    question: "Qual a principal diferença entre Arrays e Listas Ligadas?",
    answer:
      "Arrays têm acesso O(1) por índice mas inserção O(n), enquanto Listas Ligadas têm inserção O(1) mas acesso O(n). Arrays são melhores para busca, listas para inserções frequentes.",

    icon: "database",
    colors: {
      primary: "#0f2b46",
      secondary: "#1e4976",
      text: "#ffffff",
      shadow: "rgba(15, 43, 70, 0.6)",
    },
  },
  {
    id: 2,
    title: "DESIGN PATTERNS",
    subtitle: "Singleton Pattern",
    question: "Quando usar o padrão Singleton?",
    answer:
      "Use Singleton quando precisar garantir que uma classe tenha apenas uma instância global, como conexões de banco, loggers ou configurações. Cuidado com testabilidade e acoplamento.",

    icon: "layers",
    colors: {
      primary: "#0f2b46",
      secondary: "#1e4976",
      text: "#ffffff",
      shadow: "rgba(15, 43, 70, 0.6)",
    },
  },
  {
    id: 3,
    title: "ALGORITMOS",
    subtitle: "Complexidade Big O",
    question: "O que significa O(log n) na prática?",
    answer:
      "O(log n) significa que o tempo cresce logaritmicamente com o input. Exemplo: busca binária em 1 milhão de elementos precisa de apenas ~20 comparações. Muito eficiente para grandes datasets.",

    icon: "cpu",
    colors: {
      primary: "#2d4a22",
      secondary: "#4a7a38",
      text: "#ffffff",
      shadow: "rgba(45, 74, 34, 0.6)",
    },
  },
  {
    id: 4,
    title: "ARQUITETURA",
    subtitle: "Microserviços vs Monolito",
    question: "Quando escolher microserviços?",
    answer:
      "Microserviços são ideais para equipes grandes, domínios bem definidos e necessidade de escala independente. Monolitos são melhores para projetos pequenos, prototipagem rápida e equipes menores.",

    icon: "gitBranch",
    colors: {
      primary: "#5a3a31",
      secondary: "#8c5b4a",
      text: "#ffffff",
      shadow: "rgba(90, 58, 49, 0.6)",
    },
  },
  {
    id: 5,
    title: "PROGRAMAÇÃO",
    subtitle: "Clean Code",
    question: "Qual o princípio mais importante do Clean Code?",
    answer:
      "Legibilidade acima de tudo. Código é lido 10x mais que escrito. Use nomes descritivos, funções pequenas, evite comentários desnecessários e mantenha consistência no estilo.",

    icon: "code",
    colors: {
      primary: "#5a3a31",
      secondary: "#8c5b4a",
      text: "#ffffff",
      shadow: "rgba(90, 58, 49, 0.6)",
    },
  },
];

// Esquema de cores preferido
const COLOR_SCHEMES = [
  {
    primary: "#0f2b46",
    secondary: "#1e4976",
    text: "#ffffff",
    shadow: "rgba(15, 43, 70, 0.6)",
  },
  {
    primary: "#2d4a22",
    secondary: "#4a7a38",
    text: "#ffffff",
    shadow: "rgba(45, 74, 34, 0.6)",
  },
  {
    primary: "#5a3a31",
    secondary: "#8c5b4a",
    text: "#ffffff",
    shadow: "rgba(90, 58, 49, 0.6)",
  },
];

function getRandomColorScheme() {
  return COLOR_SCHEMES[Math.floor(Math.random() * COLOR_SCHEMES.length)];
}

export default function CardStack() {
  const [cards, setCards] = useState<CardData[]>(initialCards);
  const [loading, setLoading] = useState(true);

  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [nextId, setNextId] = useState(initialCards.length + 1);

  // Initialize component
  useEffect(() => {
    setLoading(false);
  }, []);

  const generateNewCard = async () => {
    try {
      const response = await fetch("/api/generate-card", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Failed to generate card");
      }

      const cardContent = await response.json();

      // Auto-refresh cache se necessário (em background)
      if (Math.random() < 0.1) {
        // 10% chance de verificar refresh
        fetch("/api/cron/daily-refresh")
          .then((res) => res.json())
          .then((result) => {
            if (result.status === "success") {
              console.log("Background cache refresh completed");
            }
          })
          .catch((err) =>
            console.log("Background refresh skipped:", err.message)
          );
      }

      return cardContent;
    } catch (error) {
      console.error("Error generating card:", error);
      // Fallback content topics
      const placeholderTopics = [
        {
          title: "ALGORITMOS",
          subtitle: "Busca Binária",
          question: "Como funciona a busca binária?",
          answer:
            "Divide o array pela metade a cada iteração, reduzindo o espaço de busca exponencialmente. Complexidade O(log n).",
          icon: "cpu",
        },
        {
          title: "ARQUITETURA",
          subtitle: "Clean Architecture",
          question: "O que é Clean Architecture?",
          answer:
            "Separação de responsabilidades em camadas, com regras de negócio independentes de frameworks e UI.",
          icon: "layers",
        },
        {
          title: "DESIGN PATTERNS",
          subtitle: "Observer Pattern",
          question: "Quando usar Observer?",
          answer:
            "Para notificar múltiplos objetos sobre mudanças de estado, criando baixo acoplamento entre componentes.",
          icon: "gitBranch",
        },
        {
          title: "ESTRUTURAS DE DADOS",
          subtitle: "Hash Tables",
          question: "Por que hash tables são eficientes?",
          answer:
            "Acesso O(1) em média através de função hash bem distribuída, ideal para lookups rápidos.",
          icon: "database",
        },
        {
          title: "PROGRAMAÇÃO",
          subtitle: "SOLID Principles",
          question: "O que significa DRY?",
          answer:
            "Don't Repeat Yourself - evite duplicação de código, centralize lógica comum em funções reutilizáveis.",
          icon: "code",
        },
        {
          title: "PERFORMANCE",
          subtitle: "Lazy Loading",
          question: "O que é lazy loading?",
          answer:
            "Carregamento sob demanda de recursos, melhorando performance inicial da aplicação.",
          icon: "cpu",
        },
        {
          title: "SEGURANÇA",
          subtitle: "JWT Tokens",
          question: "Como funciona autenticação JWT?",
          answer:
            "Token autocontido com claims assinados, permite autenticação stateless entre serviços.",
          icon: "layers",
        },
        {
          title: "DEVOPS",
          subtitle: "CI/CD Pipeline",
          question: "Por que usar CI/CD?",
          answer:
            "Automatiza build, teste e deploy, reduzindo erros humanos e acelerando entregas.",
          icon: "gitBranch",
        },
      ];
      const randomTopic =
        placeholderTopics[Math.floor(Math.random() * placeholderTopics.length)];
      return {
        ...randomTopic,
        colors: getRandomColorScheme(),
      };
    }
  };

  const removeCard = async (id: number) => {
    // Generate new card
    const cardContent = await generateNewCard();

    setCards((prevCards) => {
      const newCards = prevCards.filter((card) => card.id !== id);

      const newCard = {
        ...cardContent,
        id: nextId,
        colors: getRandomColorScheme(),
      };

      return [...newCards, newCard];
    });

    setNextId((prev) => prev + 1);
  };

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const interval = setInterval(async () => {
      // Only auto-refresh if we have the minimum number of cards
      if (cards.length >= 3) return;

      const cardContent = await generateNewCard();

      setCards((prevCards) => {
        const newCard = {
          ...cardContent,
          id: nextId,
          colors: getRandomColorScheme(),
        };

        return [...prevCards, newCard];
      });

      setNextId((prev) => prev + 1);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefreshEnabled, cards, nextId]);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "database":
        return <Database className="h-5 w-5" />;
      case "layers":
        return <Layers className="h-5 w-5" />;
      case "cpu":
        return <Cpu className="h-5 w-5" />;
      case "gitBranch":
        return <GitBranch className="h-5 w-5" />;
      case "code":
        return <Code className="h-5 w-5" />;
      case "arrowUpRight":
      default:
        return <ArrowUpRight className="h-5 w-5" />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        Carregando cards...
      </div>
    );
  }

  return (
    <div className="relative h-[600px] w-full">
      <AnimatePresence mode="popLayout">
        {cards.slice(0, 3).map((card, index) => (
          <Card
            key={card.id}
            card={card}
            index={index}
            removeCard={removeCard}
            getIconComponent={getIconComponent}
            totalCards={Math.min(cards.length, 3)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface CardProps {
  card: CardData;
  index: number;
  removeCard: (id: number) => void;
  getIconComponent: (iconName: string) => JSX.Element;
  totalCards: number;
}

function Card({
  card,
  index,
  removeCard,
  getIconComponent,
  totalCards,
}: CardProps) {
  const zIndex = totalCards - index;
  const yOffset = index * 30; // Increased vertical offset
  const xOffset = index * 5; // Added horizontal offset

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 100, x: xOffset }}
      animate={{
        opacity: 1,
        y: yOffset,
        x: xOffset,
        scale: 1 - index * 0.04,
        rotateZ: index * -3, // Slight rotation for each card
      }}
      exit={{
        opacity: 0,
        transition: { duration: 0.2 },
      }}
      transition={{
        type: "spring",
        stiffness: 500,
        damping: 50,
        mass: 1,
      }}
      style={{
        zIndex,
        boxShadow: `0 ${10 + index * 5}px ${30 + index * 10}px ${
          card.colors.shadow
        }`,
        backgroundColor: card.colors.primary,
      }}
      className="absolute left-0 top-0 h-full w-full cursor-grab overflow-hidden rounded-2xl active:cursor-grabbing"
      drag={index === 0} // Allow drag in all directions for the top card
      dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={(_, info) => {
        if (index === 0) {
          const distance = Math.sqrt(
            Math.pow(info.offset.x, 2) + Math.pow(info.offset.y, 2)
          );
          if (distance > 150) {
            // Adjust this threshold as needed
            removeCard(card.id);
          }
        }
      }}
      whileDrag={{
        scale: 1.05,
        boxShadow: `0 ${15 + index * 5}px ${40 + index * 10}px ${
          card.colors.shadow
        }`,
      }}
    >
      <motion.div
        className="relative flex h-full flex-col overflow-hidden rounded-2xl"
        style={{ color: card.colors.text }}
      >
        {/* Card Header */}
        <div className="relative p-6">
          <div className="flex items-center justify-between">
            <div
              className="rounded-2xl bg-opacity-20 p-3 backdrop-blur-sm border"
              style={{
                backgroundColor: `${card.colors.text}15`,
                borderColor: `${card.colors.text}25`,
              }}
            >
              {getIconComponent(card.icon)}
            </div>
          </div>
          {/* Subtle gradient overlay */}
          <div
            className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 blur-3xl"
            style={{ backgroundColor: card.colors.text }}
          />
        </div>

        {/* Card Title Section */}
        <div className="px-6 pb-4">
          <div className="mb-3">
            <h2 className="text-2xl font-bold leading-tight">{card.title}</h2>
            <div
              className="mt-1 text-lg font-semibold"
              style={{ color: `${card.colors.text}cc` }}
            >
              {card.subtitle}
            </div>
          </div>
        </div>

        {/* Question Section */}
        <div className="px-6 py-4 flex-1">
          <div
            className="rounded-2xl p-5 backdrop-blur-sm border relative overflow-hidden"
            style={{
              backgroundColor: `${card.colors.text}12`,
              borderColor: `${card.colors.text}20`,
            }}
          >
            {/* Question indicator */}
            <div className="absolute top-3 right-3">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                style={{ backgroundColor: `${card.colors.text}20` }}
              >
                ?
              </div>
            </div>

            <div className="pr-12">
              <div className="text-xs font-bold opacity-60 tracking-wider mb-2">
                PERGUNTA
              </div>
              <p className="text-sm font-semibold leading-relaxed opacity-95">
                {card.question}
              </p>
            </div>
          </div>
        </div>

        {/* Answer Section */}
        <div className="px-6 pb-6">
          <div
            className="rounded-2xl p-5 border relative"
            style={{
              backgroundColor: `${card.colors.text}08`,
              borderColor: `${card.colors.text}15`,
            }}
          >
            <div className="flex items-start gap-4">
              <div
                className="rounded-xl p-3 flex-shrink-0 border"
                style={{
                  backgroundColor: `${card.colors.text}12`,
                  borderColor: `${card.colors.text}20`,
                }}
              >
                {getIconComponent(card.icon)}
              </div>
              <div className="flex-1">
                <div className="text-xs font-bold opacity-60 tracking-wider mb-3">
                  RESPOSTA
                </div>
                <p className="text-sm leading-relaxed opacity-90 font-medium">
                  {card.answer}
                </p>
              </div>
            </div>

            {/* Bottom accent line */}
            <div
              className="absolute bottom-0 left-5 right-5 h-0.5 rounded-full opacity-30"
              style={{ backgroundColor: card.colors.text }}
            />
          </div>
        </div>

        {/* Drag indicator for the top card */}
        {index === 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
            <motion.div
              className="flex items-center gap-1"
              animate={{ y: [0, 3, 0] }}
              transition={{ repeat: Number.POSITIVE_INFINITY, duration: 2 }}
            >
              <div
                className="h-1 w-6 rounded-full"
                style={{ backgroundColor: `${card.colors.text}30` }}
              />
              <div
                className="h-1 w-2 rounded-full"
                style={{ backgroundColor: `${card.colors.text}50` }}
              />
              <div
                className="h-1 w-6 rounded-full"
                style={{ backgroundColor: `${card.colors.text}30` }}
              />
            </motion.div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
