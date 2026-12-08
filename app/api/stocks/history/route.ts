import { NextResponse } from "next/server";

const allowedSymbols = [
  "005930.KS",
  "000660.KS",
  "035420.KS",
  "AAPL",
  "NVDA",
  "TSLA",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const symbol =
    searchParams.get("symbol") || "005930.KS";

  if (!allowedSymbols.includes(symbol)) {
    return NextResponse.json(
      { error: "지원하지 않는 종목입니다." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1mo&interval=1d`,
      {
        cache: "no-store",
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Yahoo Finance API 요청 실패");
    }

    const data = await response.json();
    const result = data.chart?.result?.[0];

    if (!result) {
      throw new Error("주가 데이터 없음");
    }

    const timestamps = result.timestamp ?? [];
    const closes =
      result.indicators?.quote?.[0]?.close ?? [];

    const history = timestamps
      .map((timestamp: number, index: number) => ({
        date: new Date(timestamp * 1000)
          .toLocaleDateString("en-CA", {
            timeZone: result.meta.exchangeTimezoneName,
          }),
        price: closes[index],
      }))
      .filter(
        (item: { price: number | null }) =>
          typeof item.price === "number" &&
          Number.isFinite(item.price)
      );

    return NextResponse.json({
      symbol,
      currency: result.meta.currency,
      history,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "주가 데이터를 가져오지 못했습니다." },
      { status: 502 }
    );
  }
}