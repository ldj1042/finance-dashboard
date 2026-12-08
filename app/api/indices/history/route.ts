import { NextResponse } from "next/server";

const allowedSymbols = [
  "^KS11",
  "^KQ11",
  "^IXIC",
  "^GSPC",
  "^DJI",
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const symbol = searchParams.get("symbol") || "^KS11";

  if (!allowedSymbols.includes(symbol)) {
    return NextResponse.json(
      { error: "지원하지 않는 시장 지수입니다." },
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
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      throw new Error("Yahoo Finance API 요청 실패");
    }

    const data = await response.json();

    const result = data.chart?.result?.[0];

    if (!result) {
      throw new Error("시장 지수 데이터 없음");
    }

    const timestamps: number[] = result.timestamp ?? [];

    const closes: (number | null)[] =
      result.indicators?.quote?.[0]?.close ?? [];

    const history = timestamps
      .map((timestamp, index) => ({
        date: new Date(timestamp * 1000)
          .toLocaleDateString("en-CA", {
            timeZone: result.meta.exchangeTimezoneName,
          }),
        price: closes[index],
      }))
      .filter(
        (item) =>
          typeof item.price === "number" &&
          Number.isFinite(item.price)
      );

    return NextResponse.json({
      symbol,
      unit: "pt",
      history,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "시장 지수 변화 데이터를 가져오지 못했습니다.",
      },
      { status: 502 }
    );
  }
}