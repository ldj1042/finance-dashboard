import { NextResponse } from "next/server";

const indicators = [
  {
    symbol: "GC=F",
    name: "국제 금 가격",
    unit: "USD/oz",
  },
  {
    symbol: "SI=F",
    name: "국제 은 가격",
    unit: "USD/oz",
  },
  {
    symbol: "CL=F",
    name: "WTI 국제유가",
    unit: "USD/bbl",
  },
  {
    symbol: "BZ=F",
    name: "브렌트유",
    unit: "USD/bbl",
  },
  {
    symbol: "^TNX",
    name: "미국 10년물 국채금리",
    unit: "%",
  },
  {
    symbol: "DX-Y.NYB",
    name: "달러 인덱스",
    unit: "pt",
  },
  {
    symbol: "^VIX",
    name: "VIX 변동성 지수",
    unit: "pt",
  },
];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const symbol =
    searchParams.get("symbol") || "GC=F";

  const indicator = indicators.find(
    (item) => item.symbol === symbol
  );

  // 지원하지 않는 경제지표 요청 차단
  if (!indicator) {
    return NextResponse.json(
      {
        error: "지원하지 않는 경제지표입니다.",
      },
      { status: 400 }
    );
  }

  try {
    // 최근 1개월 일봉 데이터 요청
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
      throw new Error(
        "Yahoo Finance API 요청 실패"
      );
    }

    const data = await response.json();

    const result = data.chart?.result?.[0];

    if (!result) {
      throw new Error(
        "경제지표 과거 데이터 없음"
      );
    }

    const timestamps: number[] =
      result.timestamp ?? [];

    const closes: (number | null)[] =
      result.indicators?.quote?.[0]?.close ?? [];

    const timezone =
      result.meta?.exchangeTimezoneName ?? "UTC";

    // 날짜 및 종가 데이터 가공
    const history = timestamps
      .map((timestamp, index) => ({
        date: new Date(
          timestamp * 1000
        ).toLocaleDateString("en-CA", {
          timeZone: timezone,
        }),

        price: closes[index],
      }))
      .filter(
        (item) =>
          typeof item.price === "number" &&
          Number.isFinite(item.price)
      );

    if (history.length === 0) {
      throw new Error(
        "유효한 과거 데이터가 없습니다."
      );
    }

    return NextResponse.json({
      symbol: indicator.symbol,
      name: indicator.name,
      unit: indicator.unit,
      source: "Yahoo Finance",
      history,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "경제지표 과거 데이터를 가져오지 못했습니다.",
      },
      { status: 502 }
    );
  }
}