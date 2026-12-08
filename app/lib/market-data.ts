import type { MarketItem } from "./market-analysis";

// 통합 금융 데이터 타입
export type MarketData = {
  crypto: MarketItem[];
  stocks: MarketItem[];
  indices: MarketItem[];
  exchanges: MarketItem[];
  economy: MarketItem[];
  failed: string[];
  updatedAt: number;
};

// API 데이터 타입
type RawMarketItem = {
  symbol?: string;
  market?: string;
  name?: string;
  korean_name?: string;
  price?: number;
  trade_price?: number;
  changeRate?: number | null;
  signed_change_rate?: number;
};

// 유효한 숫자 확인
function isValidNumber(
  value: unknown
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

// 개별 금융 데이터를 공통 형식으로 변환
function normalizeItem(
  item: RawMarketItem
): MarketItem | null {
  const symbol = item.symbol ?? item.market;

  const name =
    item.name ??
    item.korean_name ??
    symbol;

  const price =
    item.price ?? item.trade_price;

  if (
    !symbol ||
    !name ||
    !isValidNumber(price)
  ) {
    return null;
  }

  let changeRate: number | null = null;

  if (isValidNumber(item.changeRate)) {
    changeRate = item.changeRate;
  } else if (
    isValidNumber(item.signed_change_rate)
  ) {
    changeRate =
      item.signed_change_rate * 100;
  }

  return {
    symbol,
    name,
    price,
    changeRate,
  };
}

// 배열 데이터 변환
function normalizeItems(
  items: RawMarketItem[]
): MarketItem[] {
  return items
    .map(normalizeItem)
    .filter(
      (item): item is MarketItem =>
        item !== null
    );
}

// 개별 내부 API 요청
async function fetchMarketAPI(
  url: string,
  keys: string[],
  signal?: AbortSignal
) {
  const response = await fetch(url, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `${url} 데이터 요청 실패`
    );
  }

  const data = await response.json();

  let items: RawMarketItem[] | undefined;

  if (Array.isArray(data)) {
    items = data;
  } else {
    for (const key of keys) {
      if (Array.isArray(data[key])) {
        items = data[key];
        break;
      }
    }
  }

  if (!items) {
    throw new Error(
      `${url} 데이터 형식 오류`
    );
  }

  const normalized = normalizeItems(items);

  if (normalized.length === 0) {
    throw new Error(
      `${url} 유효한 데이터 없음`
    );
  }

  const failed: string[] =
    Array.isArray(data.failed)
      ? data.failed.map(String)
      : [];

  return {
    items: normalized,
    failed,
  };
}

// 전체 금융 API 데이터 통합
export async function fetchMarketData(
  signal?: AbortSignal
): Promise<MarketData> {
  const sources = [
    {
      key: "crypto",
      name: "암호화폐",
      url: "/api/crypto",
      keys: [
        "crypto",
        "coins",
        "tickers",
        "data",
      ],
    },
    {
      key: "stocks",
      name: "주식",
      url: "/api/stocks",
      keys: ["stocks"],
    },
    {
      key: "indices",
      name: "시장 지수",
      url: "/api/indices",
      keys: ["indices"],
    },
    {
      key: "exchanges",
      name: "환율",
      url: "/api/exchange",
      keys: ["exchanges"],
    },
    {
      key: "economy",
      name: "경제지표",
      url: "/api/economy",
      keys: ["economy"],
    },
  ] as const;

  const results = await Promise.allSettled(
    sources.map((source) =>
      fetchMarketAPI(
        source.url,
        [...source.keys],
        signal
      )
    )
  );

  // 정상적인 요청 취소는 오류로 기록하지 않음
  signal?.throwIfAborted();

  const marketData: MarketData = {
    crypto: [],
    stocks: [],
    indices: [],
    exchanges: [],
    economy: [],
    failed: [],
    updatedAt: Date.now(),
  };

  results.forEach((result, index) => {
    const source = sources[index];

    if (result.status === "fulfilled") {
      marketData[source.key] =
        result.value.items;

      result.value.failed.forEach(
        (name) => {
          marketData.failed.push(
            `${source.name}: ${name}`
          );
        }
      );
    } else {
      marketData.failed.push(source.name);

      // 실제 데이터 수신 실패만 경고 출력
      console.warn(
        source.name,
        result.reason
      );
    }
  });

  const total =
    marketData.crypto.length +
    marketData.stocks.length +
    marketData.indices.length +
    marketData.exchanges.length +
    marketData.economy.length;

  if (total === 0) {
    throw new Error(
      "금융 데이터를 가져오지 못했습니다."
    );
  }

  marketData.updatedAt = Date.now();

  return marketData;
}