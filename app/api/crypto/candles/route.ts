
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const market =
    request.nextUrl.searchParams.get("market") || "KRW-BTC";

  const allowedMarkets = [
    "KRW-BTC",
    "KRW-ETH",
    "KRW-XRP",
  ];

  if (!allowedMarkets.includes(market)) {
    return NextResponse.json(
      { error: "지원하지 않는 암호화폐입니다." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `https://api.upbit.com/v1/candles/minutes/60?market=${market}&count=24`,
      {
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error("업비트 캔들 API 요청 실패");
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "캔들 데이터를 가져오지 못했습니다." },
      { status: 502 }
    );
  }
}
