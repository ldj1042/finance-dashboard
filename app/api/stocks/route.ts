
import { NextResponse } from "next/server";

const stocks = [
  { symbol: "005930.KS", name: "삼성전자" },
  { symbol: "000660.KS", name: "SK하이닉스" },
  { symbol: "035420.KS", name: "NAVER" },
  { symbol: "AAPL", name: "애플" },
  { symbol: "NVDA", name: "엔비디아" },
  { symbol: "TSLA", name: "테슬라" },
];

// 유효한 양수 데이터 확인
function validNumber(value: unknown): number | null {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0
    ? value
    : null;
}

// 거래소 시간대를 기준으로 날짜 변환
function getMarketDate(
  timestamp: number,
  timezone: string
) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(timestamp * 1000));
}

export async function GET() {
  try {
    const results = await Promise.allSettled(
      stocks.map(async (stock) => {
        const response = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(stock.symbol)}?range=5d&interval=1d`,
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
            `${stock.name} 데이터 요청 실패`
          );
        }

        const data = await response.json();

        const result = data.chart?.result?.[0];
        const meta = result?.meta;

        if (!meta || data.chart?.error) {
          throw new Error(
            `${stock.name} 데이터 없음`
          );
        }

        // 기존 시세 데이터
        const price =
          validNumber(meta.regularMarketPrice);

        const changeRate =
          meta.regularMarketChangePercent ?? null;

        let high =
          validNumber(meta.regularMarketDayHigh);

        let low =
          validNumber(meta.regularMarketDayLow);

        let volume =
          validNumber(meta.regularMarketVolume);

        const marketTime =
          validNumber(meta.regularMarketTime);

        // 일봉 데이터
        const timestamps: number[] =
          result.timestamp ?? [];

        const quote =
          result.indicators?.quote?.[0];

        const timezone =
          meta.exchangeTimezoneName ??
          (stock.symbol.endsWith(".KS")
            ? "Asia/Seoul"
            : "America/New_York");

        // 기존 시세와 동일한 거래일의 일봉 확인
        if (
          quote &&
          marketTime !== null &&
          (high === null ||
            low === null ||
            volume === null)
        ) {
          const marketDate = getMarketDate(
            marketTime,
            timezone
          );

          for (
            let i = timestamps.length - 1;
            i >= 0;
            i--
          ) {
            const candleDate = getMarketDate(
              timestamps[i],
              timezone
            );

            if (candleDate !== marketDate) {
              continue;
            }

            high =
              high ??
              validNumber(quote.high?.[i]);

            low =
              low ??
              validNumber(quote.low?.[i]);

            volume =
              volume ??
              validNumber(quote.volume?.[i]);

            break;
          }
        }

        return {
          symbol: stock.symbol,
          name: stock.name,
          currency: meta.currency,
          price,
          changeRate,
          high,
          low,
          volume,
          marketTime,
        };
      })
    );

    const stockData = results.flatMap((result) =>
      result.status === "fulfilled"
        ? [result.value]
        : []
    );

    const failed = stocks
      .filter(
        (_, index) =>
          results[index].status === "rejected"
      )
      .map((stock) => stock.symbol);

    if (stockData.length === 0) {
      return NextResponse.json(
        {
          error: "주식 데이터를 가져오지 못했습니다.",
          failed,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      stocks: stockData,
      failed,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "주식 데이터 수집 실패",
      },
      { status: 502 }
    );
  }
}
