import { NextResponse } from "next/server";

const currencies = [
  {
    symbol: "USDKRW=X",
    name: "미국 달러",
    currency: "USD",
    flag: "🇺🇸",
    unit: 1,
  },
  {
    symbol: "JPYKRW=X",
    name: "일본 엔",
    currency: "JPY",
    flag: "🇯🇵",
    unit: 100,
  },
  {
    symbol: "EURKRW=X",
    name: "유럽 유로",
    currency: "EUR",
    flag: "🇪🇺",
    unit: 1,
  },
  {
    symbol: "CNYKRW=X",
    name: "중국 위안",
    currency: "CNY",
    flag: "🇨🇳",
    unit: 1,
  },
  {
    symbol: "GBPKRW=X",
    name: "영국 파운드",
    currency: "GBP",
    flag: "🇬🇧",
    unit: 1,
  },
];

async function fetchExchange(
  currency: (typeof currencies)[number]
) {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(currency.symbol)}?range=5d&interval=1d`,
    {
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error(`${currency.name} API 요청 실패`);
  }

  const data = await response.json();

  const meta = data.chart?.result?.[0]?.meta;

  if (
    !meta ||
    typeof meta.regularMarketPrice !== "number"
  ) {
    throw new Error(`${currency.name} 데이터 없음`);
  }

  return {
    symbol: currency.symbol,
    name: currency.name,
    currency: currency.currency,
    flag: currency.flag,
    unit: currency.unit,

    price: meta.regularMarketPrice * currency.unit,

    changeRate:
      meta.regularMarketChangePercent ?? null,

    high:
      typeof meta.regularMarketDayHigh === "number"
        ? meta.regularMarketDayHigh * currency.unit
        : null,

    low:
      typeof meta.regularMarketDayLow === "number"
        ? meta.regularMarketDayLow * currency.unit
        : null,

    marketTime: meta.regularMarketTime ?? null,
  };
}

export async function GET() {
  const results = await Promise.allSettled(
    currencies.map((currency) =>
      fetchExchange(currency)
    )
  );

  const exchanges = [];
  const failed: string[] = [];

  for (let i = 0; i < results.length; i++) {
    const result = results[i];

    if (result.status === "fulfilled") {
      exchanges.push(result.value);
    } else {
      failed.push(currencies[i].name);
      console.error(result.reason);
    }
  }

  if (exchanges.length === 0) {
    return NextResponse.json(
      {
        error: "환율 데이터를 가져오지 못했습니다.",
        failed,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    exchanges,
    failed,
  });
}