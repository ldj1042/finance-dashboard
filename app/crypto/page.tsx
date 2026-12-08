
"use client";

import { useEffect, useState } from "react";

import {
  Bitcoin,
  TrendingUp,
  TrendingDown,
  Minus,
  Database,
  RefreshCw,
  Clock,
  Activity,
  Info,
} from "lucide-react";

import CryptoChart from "../ui/crypto-chart";

type Crypto = {
  market: string;
  trade_price: number;
  signed_change_rate: number;
  high_price: number;
  low_price: number;
  acc_trade_price_24h: number;
};

// 암호화폐별 디자인 설정
const coinInfo: Record<
  string,
  {
    name: string;
    symbol: string;
    color: string;
    background: string;
  }
> = {
  "KRW-BTC": {
    name: "비트코인",
    symbol: "₿",
    color: "text-orange-600",
    background: "bg-orange-50",
  },
  "KRW-ETH": {
    name: "이더리움",
    symbol: "◆",
    color: "text-indigo-600",
    background: "bg-indigo-50",
  },
  "KRW-XRP": {
    name: "리플",
    symbol: "X",
    color: "text-slate-700",
    background: "bg-slate-100",
  },
};

function formatPrice(price: number) {
  return price.toLocaleString("ko-KR") + "원";
}

export default function CryptoPage() {
  const [coins, setCoins] = useState<Crypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  // 암호화폐 데이터 수집 및 자동 갱신
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();

    async function fetchCrypto() {
      try {
        const response = await fetch("/api/crypto", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("API 요청 실패");
        }

        const data = await response.json();

        if (!active) return;

        setCoins(data);
        setError("");

        setLastUpdated(
          new Date().toLocaleString("ko-KR", {
            timeZone: "Asia/Seoul",
          })
        );
      } catch (error) {
        if (!active || controller.signal.aborted) return;

        console.error(error);
        setError("암호화폐 데이터를 가져오지 못했습니다.");
      } finally {
        if (active) {
          setLoading(false);
          timer = setTimeout(fetchCrypto, 30000);
        }
      }
    }

    fetchCrypto();

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const partial = !loading && coins.length < 3;

  // 데이터 수신 상태
  const statusText = error
    ? "데이터 수신 실패"
    : loading
      ? "데이터 연결 중"
      : partial
        ? "일부 데이터 수신 실패"
        : "데이터 수신 정상";

  const statusColor = error
    ? "bg-red-50 text-red-700"
    : loading
      ? "bg-slate-100 text-slate-600"
      : partial
        ? "bg-amber-50 text-amber-700"
        : "bg-green-50 text-green-700";

  const dotColor = error
    ? "bg-red-500"
    : loading
      ? "bg-slate-400"
      : partial
        ? "bg-amber-500"
        : "bg-green-500";

  return (
    <main className="min-h-screen bg-slate-100 p-4 sm:p-6 lg:p-8">

      {/* 페이지 제목 */}
      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-blue-600">
            CRYPTO MARKET
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            암호화폐 시장
          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            실시간 암호화폐 시세 및 거래대금 정보
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">

          <Activity
            size={19}
            className="text-blue-600"
          />

          <span className="text-sm font-medium text-slate-600">
            암호화폐 모니터링
          </span>

        </div>

      </header>

      {/* 데이터 수집 현황 */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <h2 className="text-lg font-bold text-slate-900">
            데이터 수집 현황
          </h2>

          <div
            role="status"
            className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${statusColor}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${dotColor}`}
            />

            {statusText}
          </div>

        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {/* 수신 데이터 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Database size={17} />
              수신한 암호화폐
            </div>

            <p className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
              {coins.length}

              <span className="text-lg font-medium text-slate-400">
                {" "}/ 3개
              </span>
            </p>

          </div>

          {/* 자동 갱신 주기 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <RefreshCw size={17} />
              자동 갱신 주기
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              30초
            </p>

            <p className="mt-1 text-xs text-slate-400">
              요청 완료 후 자동 갱신
            </p>

          </div>

          {/* 마지막 수신 시간 */}
          <div className="rounded-xl bg-slate-50 p-4">

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Clock size={17} />
              마지막 수신 시간
            </div>

            <p className="mt-3 text-base font-bold tabular-nums text-slate-900">
              {lastUpdated || "수신 대기 중"}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              한국 표준시 (KST)
            </p>

          </div>

        </div>

      </section>

      {/* 로딩 안내 */}
      {loading && (
        <div className="mt-6 flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">

          <RefreshCw
            size={18}
            className="animate-spin"
          />

          암호화폐 데이터를 불러오는 중입니다...

        </div>
      )}

      {/* 오류 안내 */}
      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          {coins.length > 0 && " 이전 데이터를 표시합니다."}
        </div>
      )}

      {!error && partial && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          일부 암호화폐 데이터를 수신하지 못했습니다.
        </div>
      )}

      {/* 주요 암호화폐 */}
      <section className="mt-8">

        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
            주요 암호화폐
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            원화 마켓 기준 주요 암호화폐 시세
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

          {coins.map((coin) => {
            const info = coinInfo[coin.market] ?? {
              name: coin.market,
              symbol: "?",
              color: "text-slate-600",
              background: "bg-slate-100",
            };

            const changeRate =
              coin.signed_change_rate * 100;

            const rateColor =
              changeRate > 0
                ? "text-red-600"
                : changeRate < 0
                  ? "text-blue-600"
                  : "text-slate-500";

            const RateIcon =
              changeRate > 0
                ? TrendingUp
                : changeRate < 0
                  ? TrendingDown
                  : Minus;

            return (
              <article
                key={coin.market}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:border-blue-200 hover:shadow-md sm:p-6"
              >

                {/* 암호화폐 이름 및 아이콘 */}
                <div className="flex items-center gap-3">

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${info.background} ${info.color}`}
                  >
                    {coin.market === "KRW-BTC" ? (
                      <Bitcoin size={26} />
                    ) : (
                      <span className="text-2xl font-bold">
                        {info.symbol}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">

                    <h3 className="text-lg font-bold text-slate-900">
                      {info.name}
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      {coin.market}
                    </p>

                  </div>

                </div>

                {/* 현재 가격 */}
                <div className="mt-6">

                  <p className="text-xs font-medium text-slate-500">
                    현재 가격
                  </p>

                  <p className="mt-2 break-words text-2xl font-bold tracking-tight tabular-nums text-slate-900">
                    {formatPrice(coin.trade_price)}
                  </p>

                  <div
                    className={`mt-3 flex items-center gap-2 text-sm font-semibold ${rateColor}`}
                  >
                    <RateIcon size={18} />

                    <span>
                      {changeRate > 0 ? "+" : ""}
                      {changeRate.toFixed(2)}%
                    </span>

                    <span className="text-xs font-normal text-slate-400">
                      전일 대비
                    </span>

                  </div>

                </div>

                {/* 상세 거래 정보 */}
                <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <TrendingUp
                        size={16}
                        className="text-red-500"
                      />
                      고가
                    </div>

                    <p className="text-sm font-semibold tabular-nums text-red-600">
                      {formatPrice(coin.high_price)}
                    </p>

                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <TrendingDown
                        size={16}
                        className="text-blue-500"
                      />
                      저가
                    </div>

                    <p className="text-sm font-semibold tabular-nums text-blue-600">
                      {formatPrice(coin.low_price)}
                    </p>

                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">

                    <div className="flex items-center gap-2 text-sm text-slate-500">
                      <Activity size={16} />
                      24시간 거래대금
                    </div>

                    <p className="text-sm font-semibold tabular-nums text-slate-900">
                      {(
                        coin.acc_trade_price_24h /
                        100000000
                      ).toLocaleString("ko-KR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                      억 원
                    </p>

                  </div>

                </div>

              </article>
            );
          })}

        </div>

      </section>

      {/* 기존 암호화폐 시세 그래프 */}
      <CryptoChart />

      {/* 데이터 출처 및 안내 */}
      <footer className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

        <div className="flex items-center gap-2">

          <Info
            size={18}
            className="text-blue-600"
          />

          <h2 className="text-sm font-bold text-slate-700">
            데이터 출처 및 이용 안내
          </h2>

        </div>

        <div className="mt-4 space-y-2 text-xs leading-relaxed text-slate-500">

          <p>데이터 출처: 업비트 Open API</p>

          <p>
            모든 암호화폐 가격은 원화(KRW) 기준입니다.
          </p>

          <p>
            암호화폐 시세는 요청 완료 후 30초마다 자동 갱신됩니다.
          </p>

          <p>
            24시간 거래대금은 최근 24시간 누적 거래대금입니다.
          </p>

          <p>
            제공되는 정보는 시장 모니터링을 위한 자료이며 투자 추천이 아닙니다.
          </p>

        </div>

        <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">

          Smart Finance Dashboard · Crypto Market

        </div>

      </footer>

    </main>
  );
}
