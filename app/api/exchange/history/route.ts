import { NextResponse } from "next/server";

const currencies = [
  { symbol: "USDKRW=X", currency: "USD", unit: 1 },
  { symbol: "JPYKRW=X", currency: "JPY", unit: 100 },
  { symbol: "EURKRW=X", currency: "EUR", unit: 1 },
  { symbol: "CNYKRW=X", currency: "CNY", unit: 1 },
  { symbol: "GBPKRW=X", currency: "GBP", unit: 1 },
];

type History = {
  date: string;
  price: number;
};

// Yahoo Finance 과거 환율 데이터 수집
async function fetchHistory(
  symbol: string,
  unit: number = 1
): Promise<History[]> {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
    {
      cache: "no-store",
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error(`${symbol} API 요청 실패`);
  }

  const data = await response.json();

  const result = data.chart?.result?.[0];

  if (!result) {
    throw new Error(`${symbol} 환율 데이터 없음`);
  }

  const timestamps: number[] =
    result.timestamp ?? [];

  const closes: (number | null)[] =
    result.indicators?.quote?.[0]?.close ?? [];

  const history: History[] = [];

  timestamps.forEach((timestamp, index) => {
    const price = closes[index];

    if (
      typeof price === "number" &&
      Number.isFinite(price) &&
      price > 0
    ) {
      history.push({
        date: new Date(timestamp * 1000)
          .toLocaleDateString("en-CA", {
            timeZone: "Europe/London",
          }),

        price: price * unit,
      });
    }
  });

  return history;
}

// 중국 위안화 교차 환율 계산
async function fetchCnyHistory(): Promise<History[]> {
  const [usdKrw, usdCny] = await Promise.all([
    fetchHistory("USDKRW=X"),
    fetchHistory("CNY=X"),
  ]);

  const cnyMap = new Map(
    usdCny.map((item) => [item.date, item.price])
  );

  const history: History[] = [];

  for (const item of usdKrw) {
    const cnyPrice = cnyMap.get(item.date);

    if (
      typeof cnyPrice === "number" &&
      cnyPrice > 0
    ) {
      history.push({
        date: item.date,
        price: item.price / cnyPrice,
      });
    }
  }

  return history;
}

// 환율 그래프 API
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const symbol =
    searchParams.get("symbol") || "USDKRW=X";

  const currency = currencies.find(
    (item) => item.symbol === symbol
  );

  if (!currency) {
    return NextResponse.json(
      { error: "지원하지 않는 통화입니다." },
      { status: 400 }
    );
  }

  try {
    let history: History[];

    // 중국 위안화는 교차 환율 사용
    if (symbol === "CNYKRW=X") {
      history = await fetchCnyHistory();
    } else {
      // 나머지 통화는 기존 방식 유지
      history = await fetchHistory(
        symbol,
        currency.unit
      );
    }

    if (history.length < 2) {
      throw new Error("과거 환율 데이터 부족");
    }

    history.sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    return NextResponse.json({
      symbol,
      currency: currency.currency,
      unit: currency.unit,

      source:
        symbol === "CNYKRW=X"
          ? "Yahoo Finance (교차 환율)"
          : "Yahoo Finance",

      history,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "환율 변화 데이터를 가져오지 못했습니다.",
      },
      { status: 502 }
    );
  }
}