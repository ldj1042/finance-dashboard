import { NextResponse } from "next/server";

const indices = [
  { symbol: "^KS11", name: "코스피", region: "KR" },
  { symbol: "^KQ11", name: "코스닥", region: "KR" },
  { symbol: "^IXIC", name: "나스닥", region: "US" },
  { symbol: "^GSPC", name: "S&P 500", region: "US" },
  { symbol: "^DJI", name: "다우존스", region: "US" },
];

async function fetchIndex(index: (typeof indices)[number]) {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(index.symbol)}?range=5d&interval=1d`,
    {
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error(`${index.name} API 요청 실패`);
  }

  const data = await response.json();
  const meta = data.chart?.result?.[0]?.meta;

  if (!meta || typeof meta.regularMarketPrice !== "number") {
    throw new Error(`${index.name} 데이터 없음`);
  }

  return {
    symbol: index.symbol,
    name: index.name,
    region: index.region,
    price: meta.regularMarketPrice,
    changeRate: meta.regularMarketChangePercent ?? null,
    high: meta.regularMarketDayHigh ?? null,
    low: meta.regularMarketDayLow ?? null,
    marketTime: meta.regularMarketTime ?? null,
  };
}

export async function GET() {
  const results = await Promise.allSettled(
    indices.map((index) => fetchIndex(index))
  );

  const marketIndices = [];
  const failed: string[] = [];

  for (let i = 0; i < results.length; i++) {
    const result = results[i];

    if (result.status === "fulfilled") {
      marketIndices.push(result.value);
    } else {
      failed.push(indices[i].name);
      console.error(result.reason);
    }
  }

  if (marketIndices.length === 0) {
    return NextResponse.json(
      {
        error: "시장 지수 데이터를 가져오지 못했습니다.",
        failed,
      },
      { status: 502 }
    );
  }

  return NextResponse.json({
    indices: marketIndices,
    failed,
  });
}