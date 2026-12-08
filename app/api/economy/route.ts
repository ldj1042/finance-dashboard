import { NextResponse } from "next/server";

const indicators = [
  {
    symbol: "GC=F",
    name: "국제 금 가격",
    category: "commodity",
    unit: "USD/oz",
    description: "대표적인 안전자산인 금의 선물 가격",
  },
  {
    symbol: "SI=F",
    name: "국제 은 가격",
    category: "commodity",
    unit: "USD/oz",
    description: "귀금속 및 산업 원자재인 은의 선물 가격",
  },
  {
    symbol: "CL=F",
    name: "WTI 국제유가",
    category: "commodity",
    unit: "USD/bbl",
    description: "미국 서부 텍사스산 원유 선물 가격",
  },
  {
    symbol: "BZ=F",
    name: "브렌트유",
    category: "commodity",
    unit: "USD/bbl",
    description: "국제 원유 가격의 대표적인 기준",
  },
  {
    symbol: "^TNX",
    name: "미국 10년물 국채금리",
    category: "financial",
    unit: "%",
    description: "글로벌 금융시장의 대표적인 장기 시장금리",
  },
  {
    symbol: "DX-Y.NYB",
    name: "달러 인덱스",
    category: "financial",
    unit: "pt",
    description: "주요 6개 통화 대비 미국 달러의 가치",
  },
  {
    symbol: "^VIX",
    name: "VIX 변동성 지수",
    category: "financial",
    unit: "pt",
    description: "S&P 500의 향후 30일 예상 변동성 지수",
  },
];

type Indicator = (typeof indicators)[number];

// 유효한 숫자 확인
function validNumber(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value)
    ? value
    : null;
}

// 국채금리 상세 데이터 검증
function validDetail(
  value: unknown,
  symbol: string
): number | null {
  const number = validNumber(value);

  if (number === null) {
    return null;
  }

  // 국채금리 상세 데이터의 0값은
  // 누락 가능성이 있는 값으로 처리
  if (symbol === "^TNX" && number === 0) {
    return null;
  }

  return number;
}

// 개별 경제지표 데이터 수집
async function fetchIndicator(indicator: Indicator) {
  const response = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(indicator.symbol)}?range=5d&interval=1d`,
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
      `${indicator.name} API 요청 실패`
    );
  }

  const data = await response.json();

  const result = data.chart?.result?.[0];

  if (!result?.meta) {
    throw new Error(
      `${indicator.name} 데이터 없음`
    );
  }

  const meta = result.meta;

  const price = validNumber(
    meta.regularMarketPrice
  );

  if (price === null) {
    throw new Error(
      `${indicator.name} 현재 가격 없음`
    );
  }

  // 등락률은 0도 정상적인 값이므로 유지
  const changeRate =
    validNumber(meta.regularMarketChangePercent) ??
    validNumber(meta.fulldayChangePercent);

  return {
    symbol: indicator.symbol,
    name: indicator.name,
    category: indicator.category,
    unit: indicator.unit,
    description: indicator.description,

    price,
    changeRate,

    high: validDetail(
      meta.regularMarketDayHigh,
      indicator.symbol
    ),

    low: validDetail(
      meta.regularMarketDayLow,
      indicator.symbol
    ),

    volume: validNumber(
      meta.regularMarketVolume
    ),

    yearHigh: validDetail(
      meta.fiftyTwoWeekHigh,
      indicator.symbol
    ),

    yearLow: validDetail(
      meta.fiftyTwoWeekLow,
      indicator.symbol
    ),

    marketTime: validNumber(
      meta.regularMarketTime
    ),
  };
}

// 경제지표 API
export async function GET() {
  try {
    const results = await Promise.allSettled(
      indicators.map((indicator) =>
        fetchIndicator(indicator)
      )
    );

    const economy: Awaited<
      ReturnType<typeof fetchIndicator>
    >[] = [];

    const failed: string[] = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        economy.push(result.value);
      } else {
        failed.push(indicators[index].name);

        console.error(
          indicators[index].name,
          result.reason
        );
      }
    });

    if (economy.length === 0) {
      return NextResponse.json(
        {
          error: "경제지표 데이터를 가져오지 못했습니다.",
          failed,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      economy,
      failed,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "경제지표 API 요청 중 오류가 발생했습니다.",
      },
      { status: 500 }
    );
  }
}