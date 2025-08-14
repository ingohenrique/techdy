interface CachedCard {
  id: string;
  title: string;
  subtitle: string;
  question: string;
  answer: string;
  icon: string;
  createdAt: Date;
}

interface CardCache {
  cards: CachedCard[];
  lastRefresh: Date;
  usedCards: Set<string>;
}

// Cache em memória - persiste enquanto o servidor estiver rodando
let cardCache: CardCache = {
  cards: [],
  lastRefresh: new Date(0), // Force initial refresh
  usedCards: new Set(),
};

const CACHE_DURATION_HOURS = 24; // Refresh diário
const BATCH_SIZE = 30;

export function needsRefresh(): boolean {
  const now = new Date();
  const timeDiff = now.getTime() - cardCache.lastRefresh.getTime();
  const hoursDiff = timeDiff / (1000 * 60 * 60);

  return hoursDiff >= CACHE_DURATION_HOURS || cardCache.cards.length === 0;
}

export function getAvailableCard(): CachedCard | null {
  // Filtra cards que ainda não foram usados
  const availableCards = cardCache.cards.filter(
    (card) => !cardCache.usedCards.has(card.id)
  );

  // Se não há cards disponíveis, reset o uso
  if (availableCards.length === 0) {
    cardCache.usedCards.clear();
    return cardCache.cards.length > 0 ? cardCache.cards[0] : null;
  }

  // Retorna card aleatório dos disponíveis
  const randomIndex = Math.floor(Math.random() * availableCards.length);
  const selectedCard = availableCards[randomIndex];

  // Marca como usado
  cardCache.usedCards.add(selectedCard.id);

  return selectedCard;
}

export function updateCache(
  newCards: Omit<CachedCard, "id" | "createdAt">[]
): void {
  const now = new Date();

  cardCache.cards = newCards.map((card, index) => ({
    ...card,
    id: `${now.getTime()}-${index}`, // ID único baseado em timestamp
    createdAt: now,
  }));

  cardCache.lastRefresh = now;
  cardCache.usedCards.clear(); // Reset usage tracking

  console.log(`Cache updated with ${newCards.length} new cards`);
}

export function getCacheStats() {
  return {
    totalCards: cardCache.cards.length,
    usedCards: cardCache.usedCards.size,
    availableCards: cardCache.cards.length - cardCache.usedCards.size,
    lastRefresh: cardCache.lastRefresh,
    needsRefresh: needsRefresh(),
  };
}
