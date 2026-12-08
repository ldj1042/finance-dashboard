
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await fetch(
      "https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH,KRW-XRP",
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(`Upbit API error: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json(data);
  } catch (error) {
    console.error("암호화폐 데이터 수집 오류:", error);

    return NextResponse.json(
      { error: "암호화폐 데이터를 가져오지 못했습니다." },
      { status: 502 }
    );
  }
}
